// KanbanBoard.jsx — 3-column kanban + list view toggle
const KanbanBoard = ({ tasks, onStartTask, onSubmitProof, onViewBadge, view, onViewChange }) => {
  const columns = [
    { id: 'Pending',     label: 'Pending',     color: '#64748B', count: tasks.filter(t=>t.status==='Pending').length },
    { id: 'In Progress', label: 'In Progress',  color: '#6366F1', count: tasks.filter(t=>['In Progress','Auditing'].includes(t.status)).length },
    { id: 'Verified',    label: 'Verified',     color: '#10B981', count: tasks.filter(t=>t.status==='Verified').length },
  ];

  const tasksByCol = {
    'Pending':     tasks.filter(t => t.status === 'Pending'),
    'In Progress': tasks.filter(t => ['In Progress','Auditing'].includes(t.status)),
    'Verified':    tasks.filter(t => t.status === 'Verified'),
  };

  return (
    <div style={{padding:'24px 28px', height:'100%', boxSizing:'border-box', display:'flex', flexDirection:'column', gap:0}}>
      {/* Header */}
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24}}>
        <div>
          <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:600, color:'#F1F5F9', marginBottom:4}}>Your Roadmap</div>
          <div style={{fontSize:13, color:'#64748B', fontFamily:"'DM Sans',sans-serif"}}>{tasks.length} tasks generated</div>
        </div>
        {/* View toggle */}
        <div style={{display:'flex', background:'#111827', border:'1px solid #2A3347', borderRadius:7, padding:3, gap:2}}>
          {[{v:'kanban',icon:'layout-dashboard'},{v:'list',icon:'list'}].map(({v,icon})=>(
            <button key={v} onClick={()=>onViewChange(v)} style={{
              background: view===v ? '#1A2236' : 'transparent',
              border: view===v ? '1px solid #2A3347' : '1px solid transparent',
              borderRadius:5, padding:'5px 10px', cursor:'pointer', color: view===v ? '#F1F5F9' : '#4B5C70', display:'flex',
            }}>
              <i data-lucide={icon} style={{width:15,height:15}}></i>
            </button>
          ))}
        </div>
      </div>

      {view === 'kanban' ? (
        /* Kanban columns */
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16, flex:1, minHeight:0}}>
          {columns.map(col => (
            <div key={col.id} style={{display:'flex', flexDirection:'column', gap:0, minHeight:0}}>
              {/* Column header */}
              <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:12, padding:'0 2px'}}>
                <div style={{width:8,height:8,borderRadius:'50%',background:col.color}}></div>
                <span style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:13, fontWeight:600, color:'#F1F5F9'}}>{col.label}</span>
                <span style={{fontFamily:"'DM Sans',sans-serif", fontSize:11, color:'#4B5C70', background:'#1A2236', border:'1px solid #2A3347', borderRadius:9999, padding:'1px 7px'}}>{col.count}</span>
              </div>
              {/* Cards */}
              <div style={{display:'flex', flexDirection:'column', gap:10, overflowY:'auto', paddingBottom:8}}>
                {tasksByCol[col.id].map(task => (
                  <TaskCard key={task.id} task={task} onStartTask={onStartTask} onSubmitProof={onSubmitProof} onViewBadge={onViewBadge} />
                ))}
                {tasksByCol[col.id].length === 0 && (
                  <div style={{padding:'20px 16px', textAlign:'center', fontSize:12, color:'#2A3347', fontFamily:"'DM Sans',sans-serif", border:'1px dashed #1E2A3A', borderRadius:8}}>No tasks</div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List view */
        <div style={{display:'flex', flexDirection:'column', gap:8, overflowY:'auto'}}>
          {tasks.map((task, i) => (
            <div key={task.id} style={{
              display:'grid', gridTemplateColumns:'32px 1fr auto auto auto',
              alignItems:'center', gap:12,
              background:'#1A2236', border:'1px solid #2A3347', borderRadius:7,
              padding:'12px 16px',
            }}>
              <span style={{fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:'#4B5C70'}}>{String(i+1).padStart(2,'0')}</span>
              <div>
                <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:13, fontWeight:600, color:'#F1F5F9'}}>{task.title}</div>
                <div style={{fontSize:12, color:'#64748B', fontFamily:"'DM Sans',sans-serif"}}>{task.description}</div>
              </div>
              <span style={{
                display:'inline-flex', alignItems:'center', gap:4,
                padding:'2px 8px', borderRadius:9999,
                border:`1px solid ${TASK_COLORS[task.status]?.border}`,
                background:TASK_COLORS[task.status]?.bg,
                color:TASK_COLORS[task.status]?.text,
                fontSize:10, fontWeight:700, letterSpacing:'0.06em', textTransform:'uppercase',
                fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap',
              }}>{task.status}</span>
              <span style={{fontSize:11, color:'#4B5C70', fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap'}}>{task.deadline}</span>
              <div style={{display:'flex', gap:6}}>
                {task.status === 'Pending' && <button onClick={()=>onStartTask(task.id)} style={listBtnStyle('cyan')}>Start</button>}
                {task.status === 'In Progress' && <button onClick={()=>onSubmitProof(task)} style={listBtnStyle('cyan')}>Proof</button>}
                {task.status === 'Verified' && <button onClick={()=>onViewBadge(task)} style={listBtnStyle('green')}>Hash</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const listBtnStyle = (color) => ({
  background:'transparent', border:`1px solid ${color==='cyan'?'rgba(0,194,255,0.4)':'rgba(16,185,129,0.4)'}`,
  borderRadius:5, color:color==='cyan'?'#00C2FF':'#10B981', fontFamily:"'DM Sans',sans-serif",
  fontSize:11, fontWeight:600, padding:'4px 10px', cursor:'pointer',
});

Object.assign(window, { KanbanBoard });
