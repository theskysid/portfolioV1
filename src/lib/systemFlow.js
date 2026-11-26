// Illustrative flows for the portfolio playground; these do not call a live API.
export const flows = {
  request: {
    name: 'API request',
    method: 'POST /api/ideas',
    steps: [
      { node: 'client', label: 'Client sends an idea', detail: 'A JSON request leaves the interface.', connection: 'client-api' },
      { node: 'api', label: 'API receives the request', detail: 'The service validates the input.', connection: 'api-auth' },
      { node: 'auth', label: 'Identity is verified', detail: 'The token and permissions are checked.', connection: 'auth-data' },
      { node: 'data', label: 'Data is saved', detail: 'The service stores the validated idea.', connection: 'data-api' },
      { node: 'client', label: '201 · Idea created', detail: 'The result travels back to the interface.', connection: 'api-client' },
    ],
  },
  message: {
    name: 'Live message',
    method: 'WS /messages',
    steps: [
      { node: 'client', label: 'Client opens a connection', detail: 'A persistent WebSocket connection begins.', connection: 'client-api' },
      { node: 'auth', label: 'Session is authenticated', detail: 'The sender is identified before joining.', connection: 'api-auth' },
      { node: 'api', label: 'Message reaches the service', detail: 'The service routes the incoming message.', connection: 'api-data' },
      { node: 'data', label: 'Message is stored', detail: 'Conversation history is preserved.', connection: 'data-api' },
      { node: 'client', label: 'Message delivered', detail: 'The service pushes the message to the recipient.', connection: 'api-client' },
    ],
  },
};

export const initialFlowState = { mode: 'request', phase: 'idle', step: -1, runId: 0 };

export function flowReducer(state, action) {
  switch (action.type) {
    case 'mode':
      return flows[action.mode] ? { ...initialFlowState, mode: action.mode, runId: state.runId + 1 } : state;
    case 'start':
      if (state.phase === 'running') return state;
      return { ...state, phase: action.instant ? 'complete' : 'running', step: action.instant ? flows[state.mode].steps.length - 1 : 0, runId: state.runId + 1 };
    case 'advance':
      if (state.phase !== 'running' || action.runId !== state.runId) return state;
      return state.step < flows[state.mode].steps.length - 1
        ? { ...state, step: state.step + 1 }
        : { ...state, phase: 'complete' };
    case 'finish':
      return state.phase === 'running' ? { ...state, step: flows[state.mode].steps.length - 1, phase: 'complete' } : state;
    default:
      return state;
  }
}
