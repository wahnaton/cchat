import type { Plugin } from '@oxlint/plugins'

export default {
  meta: { name: 'project' },
  rules: {
    'no-comments': {
      create(context) {
        return {
          Program() {
            for (const comment of context.sourceCode.getAllComments()) {
              context.report({
                node: comment,
                message: 'Put context in the commit message, not a comment.',
              })
            }
          },
        }
      },
    },
  },
} satisfies Plugin
