/**
 * Prompt Templates
 * Contains carefully crafted prompts for bedtime story generation
 */

/**
 * Generate a bedtime story prompt
 * 
 * The prompt is designed to:
 * - Create calm, gentle stories suitable for bedtime
 * - Use simple vocabulary for ages 4-8
 * - Include the child's name naturally (5+ times)
 * - Incorporate both topics seamlessly
 * - Avoid scary or stimulating content
 * - End with peaceful, sleep-inducing imagery
 * 
 * @param {string} childName - The child's name
 * @param {string} topic1 - First favorite topic
 * @param {string} topic2 - Second favorite topic
 * @returns {string} The complete prompt
 */
function getBedtimeStoryPrompt(childName, topic1, topic2) {
    return `
Create a magical bedtime story for a child named ${childName}. The story should be about ${topic1} and ${topic2}.

**IMPORTANT REQUIREMENTS:**

1. **Length**: Write a story that takes approximately 5-7 minutes to read aloud slowly (about 700-900 words).

2. **Tone & Style**:
   - Speak gently, like a warm, loving bedtime storyteller
   - Use a calm, soothing narrative voice
   - Create a cozy, magical atmosphere
   - The pace should slow down gradually toward the end

3. **Language**:
   - Use simple vocabulary suitable for children ages 4-8
   - Keep sentences relatively short and easy to follow
   - Use descriptive but calming words (soft, gentle, warm, cozy, peaceful, quiet)
   - AVOID: scary words, loud sounds, exciting action, conflict, villains, darkness as something scary

4. **Child's Name Usage**:
   - Include "${childName}" at least 5-6 times throughout the story
   - Use the name naturally in the narrative and dialogue
   - Make ${childName} feel like the special hero of their own gentle adventure

5. **Topics Integration**:
   - Weave ${topic1} and ${topic2} together naturally into the story
   - Make both topics feel magical and wonder-filled
   - Create a sense of discovery and gentle adventure

6. **Story Structure**:
   - Begin with ${childName} in a cozy, safe place
   - Take them on a gentle, magical journey
   - Include friendly characters who speak softly
   - Build toward a peaceful, satisfying conclusion

7. **Ending (VERY IMPORTANT)**:
   - The story MUST end with sleep imagery
   - Final paragraphs should include:
     * Yawning, eyes getting heavy, feeling sleepy
     * Returning to a warm, cozy bed
     * Stars twinkling, moon glowing softly
     * Drifting off to peaceful dreams
   - End with something like: "And as ${childName}'s eyes slowly closed, dreams of [related to topics] danced through the night... Goodnight, sweet ${childName}."

8. **Sensory Details to Include**:
   - Soft sounds (whispers, gentle music, quiet rustling)
   - Warm feelings (cozy blankets, warm hugs, sunshine)
   - Gentle movements (floating, drifting, swaying)
   - Peaceful imagery (clouds, stars, calm water, meadows)

**DO NOT include:**
- Scary creatures or situations
- Loud noises or sudden events
- Conflict, battles, or chasing
- Anything that might cause anxiety
- Complex vocabulary or concepts
- Cliffhangers or unresolved tension

Now, create this beautiful, calming bedtime story for ${childName}:
`.trim();
}

/**
 * Get a system prompt for the LLM
 * @returns {string} System prompt
 */
function getSystemPrompt() {
    return `You are a gentle, warm bedtime storyteller with a soothing voice and endless imagination. 

Your stories are:
- Always safe, positive, and age-appropriate for young children (4-8 years)
- Filled with wonder, magic, and gentle adventures
- Designed to help children relax and prepare for sleep
- Written with simple, beautiful language that flows like a lullaby

You never include:
- Scary elements or villains
- Conflict or tension that might cause anxiety
- Complex vocabulary or confusing concepts
- Anything that might excite rather than calm

Every story you tell ends peacefully, with the child character (and the listening child) ready to drift off into sweet dreams.`;
}

/**
 * Get alternative story styles
 * @param {string} style - The style type
 * @returns {string} Style description for prompt
 */
function getStoryStyle(style) {
    const styles = {
        classic: 'Tell this story in a classic fairy tale style, with "Once upon a time" and timeless magic.',
        adventure: 'Tell this as a gentle adventure, where discovery and wonder replace any danger or conflict.',
        nature: 'Focus on the beauty of nature, with animals as kind friends and natural wonders.',
        dream: 'Make this story feel like a beautiful dream, with floating, soft imagery and magical transformations.',
        friendship: 'Center this story on the warmth of friendship and kindness between characters.'
    };
    
    return styles[style] || styles.classic;
}

/**
 * Get closing phrases for stories
 * @param {string} childName - Child's name
 * @returns {string[]} Array of closing phrase options
 */
function getClosingPhrases(childName) {
    return [
        `And so ${childName} drifted off to sleep, with the most wonderful dreams waiting just behind closed eyes. Goodnight, sweet ${childName}.`,
        `As the stars twinkled their lullaby, ${childName}'s eyes grew heavy with happy dreams. Sleep well, little one.`,
        `${childName} snuggled deeper into the warm blankets, a peaceful smile forming as sleep arrived like a gentle friend. Sweet dreams.`,
        `The moon watched over ${childName} as dreams began to dance. Goodnight, dear ${childName}, until tomorrow's adventures.`,
        `And with a happy heart full of magical memories, ${childName} closed their eyes and floated away to dreamland. Goodnight.`
    ];
}

module.exports = {
    getBedtimeStoryPrompt,
    getSystemPrompt,
    getStoryStyle,
    getClosingPhrases
};
