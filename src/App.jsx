
import React from 'react'

const LOCATIONS = ['-- لا شيء --','الغرب','الشرق','الوسط','الجنوب','الشمال','ساندي','بوليتو']
const STATUSES = ['في الميدان','مشغول','مشغول - تدريب','مشغول - اختبار','خارج الخدمة']

export default function App(){
  const [dark, setDark] = React.useState(() => localStorage.getItem('theme')==='dark')
  React.useEffect(()=>{ document.documentElement.classList.toggle('dark', dark); localStorage.setItem('theme', dark?'dark':'light') },[dark])

  const [receiver, setReceiver] = React.useState('')
  const [deputy, setDeputy] = React.useState('')
  const [dropText] = React.useState('اسحب وأفلت صورة هنا، أو الصقها بـ Ctrl+V')

  const [rows, setRows] = React.useState([])
  const addRow = () => setRows(r => [...r, {name:'', code:'', status:'في الميدان', location:'-- لا شيء --'}])
  const delRow = (i) => setRows(r => r.filter((_,x)=>x!==i))
  const setCell = (i, key, val) => setRows(r => r.map((row,x)=> x===i? {...row,[key]: val} : row))

  // Drawer (mobile portrait only)
  const isMobilePortrait = () => window.innerWidth < 640 && window.innerHeight > window.innerWidth
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [draft, setDraft] = React.useState({name:'',code:'',status:'في الميدان',location:'-- لا شيء --'})
  const [editIndex, setEditIndex] = React.useState(-1)
  const openDrawerFor = (i) => {
    if(!isMobilePortrait()) return
    if(i>=0){ setDraft(rows[i]); setEditIndex(i) } else { setDraft({name:'',code:'',status:'في الميدان',location:'-- لا شيء --'}); setEditIndex(-1) }
    setDrawerOpen(true)
  }
  const saveDrawer = () => {
    if(editIndex>=0) setRows(r => r.map((row,x)=> x===editIndex? draft : row))
    else setRows(r => [...r, draft])
    setDrawerOpen(false)
  }
  const cancelDrawer = () => setDrawerOpen(false)

  // Copy toast
  const [copied, setCopied] = React.useState(false)
  const copyText = (txt) => { navigator.clipboard.writeText(txt||''); setCopied(true); setTimeout(()=>setCopied(false), 1300) }

  // Generate final text
  const clean = s => (s||'').toString().trim()
  const isNone = (loc) => /^\s*--\s*لا\s*شيء\s*--\s*$/.test(loc||'')
  const formatRow = (u) => {
    const base = `${clean(u.name)}${u.code? ' | '+clean(u.code): ''}`
    const st = clean(u.status), loc = clean(u.location)
    const hasLoc = loc && !isNone(loc)
    if(st==='في الميدان' || st===''){
      return hasLoc? `${base} | ( في الميدان ) + ( ${loc} )` : base
    }
    if(st==='مشغول' || st==='مشغول - تدريب' || st==='مشغول - اختبار'){
      return hasLoc? `${base} | ( ${st} ) + ( ${loc} )` : `${base} | ( ${st} )`
    }
    return base // خارج الخدمة يعرض بقسم خاص
  }

  const generate = () => {
    const rec = clean(receiver), dep = clean(deputy)
    const inField = [], outSvc = []
    rows.forEach(u => {
      const name = clean(u.name); if(!name) return
      if(u.status==='خارج الخدمة') outSvc.push(`${name}${u.code? ' | '+clean(u.code): ''}`)
      else inField.push(formatRow(u))
    })
    const N = inField.length + (rec?1:0) // المستلم يُحتسب ضمن العدد
    const lines = []
    lines.push('📌 استلام العمليات 📌','')
    if(rec) lines.push(`المستلم : ${rec}`)
    if(dep) lines.push(`النائب : ${dep}`)
    lines.push('')
    lines.push(`عدد و اسماء الوحدات الاسعافيه في الميدان :{${N}}`)
    if(inField.length) lines.push(...inField)
    lines.push('')
    lines.push(`خارج الخدمة : (${outSvc.length})`)
    if(outSvc.length) lines.push(...outSvc)
    lines.push('')
    lines.push('🎙️ تم استلام العمليات و جاهزون للتعامل مع البلاغات','')
    lines.push('الملاحظات : تحديث')
    return lines.join('\n')
  }

  return (
    <div className="container">
      <div className="header">
        <div className="title-wrap">
          <div className="badge left"><img src="/logo-left.png" alt="left"/></div>
          <div className="title">تحديث مركز العمليات للصحة</div>
          <div className="badge right"><img src="/logo-right.png" alt="right"/></div>
        </div>
        <div className="controls">
          <button className="btn violet"><span>رفع / لصق صورة</span></button>
          <button className="btn"><span>وضع ناتج/تفريغ</span></button>
          <button className="btn toggle" onClick={()=>setDark(d=>!d)}><span>تبديل وضع (داكن/فاتح)</span></button>
        </div>
      </div>

      <div className="card grid2">
        <div>
          <div style={{fontWeight:800, marginBottom:6}}>النتيجة النهائية</div>
          <textarea className="input" rows={10} placeholder="النتيجة ستظهر هنا..." value={generate()} readOnly />
          <div style={{fontSize:12, opacity:.7, marginTop:6}}>المستلم يُحتسب ضمن العدد ولا يُعرض ضمن قائمة الميدان.</div>
        </div>

        <div>
          <div style={{display:'grid', gap:8}}>
            <div className="grid2">
              <input className="input" placeholder="النائب | الاسم" value={deputy} onChange={e=>setDeputy(e.target.value)} />
              <input className="input" placeholder="المستلم | الاسم" value={receiver} onChange={e=>setReceiver(e.target.value)} />
            </div>
            <div className="drop">اسحب وأفلت صورة هنا، أو الصقها بـ Ctrl+V</div>

            <div className="list-head">القائمة (اضبط الاسم/الكود/الحالة/الموقع):</div>

            {rows.map((u,i)=>(
              <div className="row" key={i}>
                <input className="input" placeholder="الاسم" value={u.name} onChange={e=>setCell(i,'name',e.target.value)} onFocus={()=>openDrawerFor(i)} />
                <input className="input" placeholder="كود" value={u.code} onChange={e=>setCell(i,'code',e.target.value)} onFocus={()=>openDrawerFor(i)} />
                <select className="select" value={u.status} onChange={e=>setCell(i,'status',e.target.value)} onFocus={()=>openDrawerFor(i)}>
                  {STATUSES.map(s=><option key={s}>{s}</option>)}
                </select>
                <select className="select" value={u.location} onChange={e=>setCell(i,'location',e.target.value)} onFocus={()=>openDrawerFor(i)}>
                  {LOCATIONS.map(s=><option key={s}>{s}</option>)}
                </select>
                <button className="del" onClick={()=>delRow(i)}>حذف</button>
              </div>
            ))}

            <div style={{display:'flex', gap:10}}>
              <button className="btn violet" onClick={()=> (window.innerWidth < 640 && window.innerHeight > window.innerWidth) ? openDrawerFor(-1) : addRow()}>إضافة سطر جديد</button>
              <button className="btn copy" onClick={()=>copyText(generate())}>نسخ النتيجة</button>
              <button className="btn violet" onClick={()=>{}}>توليد النص النهائي</button>
            </div>
          </div>
        </div>
      </div>

      {copied && <div className="toast">تم النسخ</div>}

      {drawerOpen && (
        <>
          <div className="drawer-backdrop" onClick={cancelDrawer}></div>
          <aside className="drawer">
            <header>
              <span>القائمة (الاسم/الكود/الحالة/الموقع)</span>
              <button className="x" onClick={cancelDrawer}>×</button>
            </header>
            <div className="body">
              <label>الاسم</label>
              <input className="input" value={draft.name} onChange={e=>setDraft({...draft, name:e.target.value})} placeholder="الاسم رباعي" />
              <label>الكود</label>
              <input className="input" value={draft.code} onChange={e=>setDraft({...draft, code:e.target.value})} placeholder="DA5 ..." />
              <label>الحالة</label>
              <select className="select" value={draft.status} onChange={e=>setDraft({...draft, status:e.target.value})}>
                {STATUSES.map(s=><option key={s}>{s}</option>)}
              </select>
              <label>الموقع</label>
              <select className="select" value={draft.location} onChange={e=>setDraft({...draft, location:e.target.value})}>
                {LOCATIONS.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="footer">
              <button className="btn-purple" onClick={saveDrawer}>تم</button>
            </div>
          </aside>
        </>
      )}
    </div>
  )
}
