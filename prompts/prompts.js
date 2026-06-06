export const prompts = {
  // Greeting prompts
  greetings: {
    cheerful: "Say cheerfully: Have a wonderful day!",
    morning: "Say warmly: Good morning! Hope you have a fantastic day ahead!",
    evening: "Say softly: Good evening! Time to relax and unwind.",
    casual: "Hey there! How's it going?",
  },

  // Informational prompts
  announcements: {
    meeting: "Reminder: Your meeting starts in 10 minutes.",
    break: "It's time for a well-deserved break!",
    focus: "Time to focus! Let's get some work done.",
  },

  // Custom prompts
  custom: {
    motivational:
      "You've got this! Keep pushing forward and achieve your goals!",
    calm: "Take a deep breath. Everything is going to be okay.",
    celebration: "Congratulations! You did an amazing job!",
  },
};

// Helper function to get a prompt by category and key
export function getPrompt(category, key) {
  return prompts[category]?.[key] || null;
}

// Helper function to list all available prompts
export function listPrompts() {
  const allPrompts = {};
  for (const [category, categoryPrompts] of Object.entries(prompts)) {
    allPrompts[category] = Object.keys(categoryPrompts);
  }
  return allPrompts;
}

// Helper function to add a custom prompt
export function addCustomPrompt(key, text) {
  prompts.custom[key] = text;
}
