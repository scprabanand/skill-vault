// TaskCard.jsx — Individual task card, all states
const TASK_COLORS = {
  Pending:     { bg: 'rgba(100,116,139,0.10)', border: 'rgba(100,116,139,0.25)', text: '#64748B' },
  'In Progress':{ bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.3)',   text: '#6366F1' },
  Auditing:    { bg: 'rgba(0,194,255,0.10)',   border: 'rgba(0,194,255,0.3)',     text: '#00C2FF' },
  Verified:    { bg: 'rgba(16,185,129,0.12)',  border: 'rgba(16,185,129,0.3)',    text: '#10B981' },
  Overdue:     { bg: 'rgba(244,63,94,0.10)',   border: 'rgba(244,63,94,0.3)',     text: '#F43F5E' },
};

const TaskCard = ({ task, onStartTask, onSubmitProof, onViewBadge }) => {
  const [hovered, setHovered] = React.useState(false);
  const sc = TASK_COLORS[task.status] || TASK_COLORS.Pending;
  const isDeadlineSoon = task.daysLeft !== undefined && task.daysLeft <= 3 && task.status !== 'Verified';
  const isOverdue = task.daysLeft !== undefined && task.daysLeft < 0;

  const cardBorder = task.status === 'Verified'
    ? 'rgba(16,185,129,0.3)'
    : task.status === 'In Progress'
    ? 'rgba(99,102,241,0.25)'
    : hovered ? '#3B4F6E' : '#2A3347';

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#1A2236',
        border: `1px solid ${cardBorder}`,
        borderRadius: 8,
        padding: 16,
        transition: 'border-color 200ms ease, box-shadow 200ms ease, transform 200ms ease',
        boxShadow: hovered ? '0 4px 12px rgba(0,0,0,0.5)' : '0 1px 3px rgba(0,0,0,0.4)',
        transform: hovered ? 'translateY(-1px)' : 'none',
        cursor: 'default',
      }}
    >
      {/* Top row */}
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10}}>
        <span style={{fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:'#4B5C70'}}>{task.id}</span>
        <span style={{
          display:'inline-flex', alignItems:'center', gap:4,
          padding:'2px 8px', borderRadius:9999, border:`1px solid ${sc.border}`,
          background:sc.bg, color:sc.text, fontSize:10, fontWeight:700,
          letterSpacing:'0.06em', textTransform:'uppercase',
          fontFamily:"'DM Sans',sans-serif",
          animation: task.status === 'Auditing' ? 'badgePulse 1.4s ease-in-out infinite' : 'none',
        }}>
          {task.status === 'Auditing' && <span style={{width:5,height:5,borderRadius:'50%',background:'#00C2FF',display:'inline-block'}}></span>}
          {task.status}
        </span>
      </div>

      {/* Title */}
      <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:14, fontWeight:600, color:'#F1F5F9', marginBottom:6, lineHeight:1.3}}>{task.title}</div>

      {/* Description */}
      <div style={{fontSize:12, color:'#94A3B8', lineHeight:1.5, marginBottom:12}}>{task.description}</div>

      {/* Deadline */}
      {task.deadline && task.status !== 'Verified' && (
        <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:12, fontSize:11,
          color: isOverdue ? '#F43F5E' : isDeadlineSoon ? '#F59E0B' : '#4B5C70'}}>
          <i data-lucide={isOverdue || isDeadlineSoon ? 'alert-triangle' : 'clock'} style={{width:12,height:12}}></i>
          {isOverdue ? `Overdue by ${Math.abs(task.daysLeft)}d` : isDeadlineSoon ? `Due in ${task.daysLeft} days` : `Due ${task.deadline}`}
        </div>
      )}
      {task.status === 'Verified' && task.verifiedDate && (
        <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:12, fontSize:11, color:'#10B981'}}>
          <i data-lucide="check-circle" style={{width:12,height:12}}></i>
          Verified {task.verifiedDate}
        </div>
      )}

      {/* Actions */}
      <div style={{display:'flex', gap:8}}>
        {task.status === 'Pending' && (
          <button onClick={() => onStartTask(task.id)} style={tcBtnStyle('primary')}>Start Task</button>
        )}
        {task.status === 'In Progress' && (
          <button onClick={() => onSubmitProof(task)} style={tcBtnStyle('outline-cyan')}>Submit Proof</button>
        )}
        {task.status === 'Verified' && (
          <button onClick={() => onViewBadge(task)} style={tcBtnStyle('outline-green')}>
            <i data-lucide="shield-check" style={{width:11,height:11}}></i> Integrity Hash
          </button>
        )}
        {task.status === 'Auditing' && (
          <div style={{fontSize:11, color:'#00C2FF', fontFamily:"'DM Sans',sans-serif"}}>NLP engine auditing…</div>
        )}
      </div>

      {/* Hash preview for verified */}
      {task.status === 'Verified' && task.hash && (
        <div style={{marginTop:10, paddingTop:10, borderTop:'1px solid #1E2A3A', display:'flex', alignItems:'center', gap:6}}>
          <i data-lucide="lock" style={{width:11,height:11,color:'#00C2FF',flexShrink:0}}></i>
          <span style={{fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:'#22D3EE', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{task.hash}</span>
        </div>
      )}
    </div>
  );
};

const tcBtnStyle = (variant) => {
  const base = {
    fontFamily:"'DM Sans',sans-serif", fontSize:11, fontWeight:600, padding:'5px 12px',
    borderRadius:5, border:'1px solid', cursor:'pointer', display:'inline-flex', alignItems:'center', gap:5, transition:'all 150ms ease',
  };
  if (variant === 'primary') return {...base, background:'#00C2FF', color:'#0B0F1A', borderColor:'#00C2FF'};
  if (variant === 'outline-cyan') return {...base, background:'transparent', color:'#00C2FF', borderColor:'#00C2FF'};
  if (variant === 'outline-green') return {...base, background:'transparent', color:'#10B981', borderColor:'rgba(16,185,129,0.5)'};
  return {...base, background:'transparent', color:'#94A3B8', borderColor:'#2A3347'};
};

Object.assign(window, { TaskCard, TASK_COLORS });
