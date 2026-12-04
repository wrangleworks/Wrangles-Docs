// The published Agent Studio ID is public configuration, not an API secret.
function algoliaAiConfig(value) {
  const agentId = typeof value === 'string' ? value.trim() : '';
  if (!agentId) return {};
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(agentId)) {
    throw new Error('ALGOLIA_AI_AGENT_ID must be a published Agent Studio agent ID');
  }

  return {
    askAi: {
      agentId,
      // Use the published agent's configured indices, without a request override.
      memory: {enabled: false},
    },
    translations: {
      button: {
        buttonText: 'Search or ask AI',
        buttonAriaLabel: 'Search or ask AI',
      },
      modal: {
        askAiScreen: {
          errorTitleText: 'AI answers are unavailable. The owner may need to approve AI access or finish setup. You can still use search.',
        },
      },
    },
  };
}

module.exports = {algoliaAiConfig};
