import { useEffect, useReducer, useState } from 'react';
import { Braces, Check, Database, Monitor, Send, ShieldCheck } from 'lucide-react';
import { flows, flowReducer, initialFlowState } from '../lib/systemFlow';

const nodes = [
  { id: 'client', name: 'The interface', label: 'CLIENT', Icon: Monitor, x: 15, y: 50, description: 'The part people see. React turns data and interactions into an experience that feels simple.', stack: 'React · JavaScript · HTML/CSS' },
  { id: 'api', name: 'The engine', label: 'API / SERVICE', Icon: Braces, x: 44, y: 50, description: 'The logic behind the experience. Clear service boundaries keep the moving pieces understandable.', stack: 'Java · Spring Boot · REST · WebSockets' },
  { id: 'auth', name: 'The gatekeeper', label: 'IDENTITY', Icon: ShieldCheck, x: 78, y: 23, description: 'Every action needs the right permissions. Authentication and authorization protect the system.', stack: 'Spring Security · JWT' },
  { id: 'data', name: 'The memory', label: 'DATABASE', Icon: Database, x: 78, y: 77, description: 'A home for the data. Thoughtful schemas and queries help the service stay predictable.', stack: 'PostgreSQL · MySQL · JPA' },
];
const paths = {
  'client-api': 'M120 210 H352',
  'api-client': 'M352 210 H120',
  'api-auth': 'M352 210 H430 Q455 210 455 185 V121 Q455 97 480 97 H624',
  'auth-data': 'M624 97 V323',
  'api-data': 'M352 210 H430 Q455 210 455 235 V299 Q455 323 480 323 H624',
  'data-api': 'M624 323 H480 Q455 323 455 299 V235 Q455 210 430 210 H352',
};

export default function SystemPlayground({ motionEnabled }) {
  const [state, dispatch] = useReducer(flowReducer, initialFlowState);
  const [selected, setSelected] = useState('api');
  const flow = flows[state.mode];
  const activeStep = flow.steps[state.step];
  const currentNode = nodes.find(node => node.id === selected);
  const running = state.phase === 'running';

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => dispatch(motionEnabled ? { type: 'advance', runId: state.runId } : { type: 'finish' }), motionEnabled ? 850 : 0);
    return () => window.clearTimeout(timer);
  }, [running, motionEnabled, state.runId, state.step]);

  return (
    <div className="system-playground">
      <div className="playground-heading">
        <div><p className="eyebrow">AN INTERACTIVE SKETCH</p><h3>Follow <span className="serif">a request.</span></h3></div>
        <span className="simulation-label mono">SIMULATED, NOT A LIVE SERVICE</span>
      </div>
      <div className="playground-workspace">
        <div className="system-visual">
          <div className="system-toolbar">
            <div className="flow-modes" aria-label="Choose a request flow">
              {Object.entries(flows).map(([id, item]) => <button key={id} aria-pressed={state.mode === id} onClick={() => dispatch({ type: 'mode', mode: id })}>{item.name}</button>)}
            </div>
            <span className={`system-status mono ${running ? 'is-running' : ''}`}><i />{running ? 'PROCESSING' : state.phase === 'complete' ? 'DELIVERED' : 'READY'}</span>
          </div>
          <div className="system-perspective">
            <div className="system-board">
              <div className="system-grid" aria-hidden="true" />
              <svg className="system-wires" viewBox="0 0 800 420" preserveAspectRatio="none" aria-hidden="true">
                {['client-api', 'api-auth', 'api-data', 'auth-data'].map(id => <path key={id} d={paths[id]} className="wire-base" />)}
                {activeStep && <path key={`${state.runId}-${state.step}`} d={paths[activeStep.connection]} pathLength="100" className={`wire-packet ${running ? 'is-running' : ''}`} />}
              </svg>
              {nodes.map(({ id, label, Icon, x, y }) => (
                <button key={id} className={`system-node ${selected === id ? 'is-selected' : ''} ${activeStep?.node === id && running ? 'is-processing' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => setSelected(id)} aria-pressed={selected === id} aria-controls="system-node-detail" aria-label={`Inspect ${label.toLowerCase()}`}>
                  <span className="node-plinth" aria-hidden="true" />
                  <span className="node-face"><Icon size={30} strokeWidth={1.2} /><span className="node-light" /></span>
                  <span className="node-name mono">{label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="system-actionbar"><code>{flow.method}</code><button className="send-request" disabled={running} onClick={() => dispatch({ type: 'start', instant: !motionEnabled })}>{running ? 'In transit…' : state.phase === 'complete' ? 'Send again' : 'Send a request'}<Send size={15} /></button></div>
        </div>
        <div className="system-inspector">
          <div id="system-node-detail" className="node-detail" key={selected}>
            <p className="mono">INSPECTING / {currentNode.label}</p>
            <currentNode.Icon size={29} strokeWidth={1.25} />
            <h4>{currentNode.name}</h4><p>{currentNode.description}</p><span className="node-stack">{currentNode.stack}</span>
          </div>
          <div className="request-log">
            <div className="log-heading mono"><span>REQUEST TRACE</span><span>{state.phase === 'idle' ? '—' : `0${state.runId}`}</span></div>
            {state.phase === 'idle' ? <p className="trace-empty">Send a request to see what happens behind the interface. Select a block to look inside.</p> : <ol>{flow.steps.slice(0, state.step + 1).map((step, index) => <li key={`${state.runId}-${index}`}><Check size={12} /><span>{step.label}</span></li>)}</ol>}
            <p className="sr-only" role="status">{state.phase === 'complete' ? `${flow.name} demonstration complete. ${flow.steps.at(-1).label}.` : ''}</p>
          </div>
        </div>
      </div>
      <p className="playground-footnote mono">Select a block to inspect it, or send a request to follow its path. This is a demonstration.</p>
    </div>
  );
}
