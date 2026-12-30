import React, { useEffect, useState } from 'react'
import { motion } from "motion/react"
import { generateNotes, uploadPdf } from '../services/api';
import { useDispatch } from 'react-redux';
import { updateCredits } from '../redux/userSlice';
function TopicForm({ setResult, setLoading, loading, setError }) {
  const [topic, setTopic] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [examType, setExamType] = useState("");
  const [revisionMode, setRevisionMode] = useState(false);
  const [includeDiagram, setIncludeDiagram] = useState(false);
  const [includeChart, setIncludeChart] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const dispatch = useDispatch()
  const [doc, setDoc] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadFailed, setUploadFailed] = useState(false)

  const handleFile = async (e) => {
    setUploadFailed(false); setDoc(null)
    const file = e.target.files[0]
    if (!file) return
    setError(""); setDoc(null); setUploading(true)
    try {
      setDoc(await uploadPdf(file))
    } catch (error) {
      setUploadFailed(true)
      setError(error.response?.data?.message || "Upload failed (max 5 MB)")
    }
    setUploading(false)
  }

  const handleSubmit = async () => {
    if (!topic.trim()) {
      setError("Please enter the topic")
      return;
    }
    if (uploadFailed) {
      setError("Your PDF did not upload. Choose it again, or reload the page to continue without it.")
      return
    }
    setError("")
    setLoading(true)
    setResult(null)
    
    try {

      const result = await generateNotes({topic,
        classLevel,
        examType,
        revisionMode,
        includeDiagram,
        includeChart,
        documentId: doc?.documentId})
        setResult(result.data)
        setLoading(false)
        setClassLevel("")
        setTopic("")
        setExamType("")
        setIncludeChart(false)
        setRevisionMode(false)
        setIncludeDiagram(false)

        if(typeof result.creditsLeft === "number"){
          dispatch(updateCredits(result.creditsLeft));

        }


    } catch (error) {
   console.log(error)
   setError(error.response?.data?.message || "Failed to fetch notes from server");
      setLoading(false)
    }
  }

  useEffect(()=>{
  if(!loading){
    setProgress(0);
    setProgressText("")
    return;
  }
  let value = 0;

  const interval = setInterval(()=>{
    value += Math.random() * 8

     if (value >= 95) {
      value = 95;
      setProgressText("Almost done…");
      clearInterval(interval);
    } else if (value > 70) {
      setProgressText("Finalizing notes…");
    } else if (value > 40) {
      setProgressText("Processing content…");
    } else {
      setProgressText("Generating notes…");
    }

    setProgress(Math.floor(value))

  },700)

  return () => clearInterval(interval);


  },[loading])





  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="
        rounded-2xl
        bg-gradient-to-br  from-black/90 via-black/80 to-black/90
        backdrop-blur-2xl
        border border-white/10
        shadow-[0_25px_60px_rgba(0,0,0,0.75)]
        p-8
        space-y-6
        text-white
      ">

      <input type="text" className=' w-full p-3 rounded-xl
        bg-white/10 backdrop-blur-lg
        border border-white/20
        placeholder-gray-400
        text-white
        focus:outline-none focus:ring-2 focus:ring-white/30' placeholder='Enter topic (e.g. Web Development)'
        onKeyDown={(e) => e.key === 'Enter' && !loading && !uploading && handleSubmit()}
        onChange={(e) => setTopic(e.target.value)}
        value={topic}
      />
      <div className='grid gap-4 md:grid-cols-2'>
      <input type="text" className=' w-full p-3 rounded-xl
        bg-white/10 backdrop-blur-lg
        border border-white/20
        placeholder-gray-400
        text-white
        focus:outline-none focus:ring-2 focus:ring-white/30'
        placeholder='Class / Level (e.g. Class 10)'
        onChange={(e) => setClassLevel(e.target.value)}
        value={classLevel}
      />
      <input type="text" className=' w-full p-3 rounded-xl
        bg-white/10 backdrop-blur-lg
        border border-white/20
        placeholder-gray-400
        text-white
        focus:outline-none focus:ring-2 focus:ring-white/30'
        placeholder='Exam Type (e.g. CBSE, JEE, NEET)'
        onChange={(e) => setExamType(e.target.value)}
        value={examType}
      />
      </div>

      <label className='block cursor-pointer rounded-xl border-2 border-dashed border-white/20 bg-white/5 p-5 text-center hover:border-emerald-400 hover:bg-white/10 transition focus-within:ring-2 focus-within:ring-white/40'>
        <input type="file" accept="application/pdf" onChange={handleFile} disabled={uploading || loading} className='sr-only' />
        <span className='block text-2xl'>📄</span>
        <span className={`block text-sm font-medium ${doc ? 'text-emerald-300' : 'text-gray-200'}`}>
          {uploading ? "Reading your PDF…" : doc ? `✓ Using ${doc.name}` : "Upload syllabus or notes PDF (optional)"}
        </span>
        <span className='block text-xs text-gray-400 mt-1'>{doc ? "Click to choose a different file" : "Text PDFs up to 5 MB and 100 pages"}</span>
      </label>

      <div className='flex flex-col md:flex-row md:justify-center gap-6'>
        <Toggle label="Exam Revision Mode" checked={revisionMode} onChange={() => setRevisionMode(!revisionMode)} />
        <Toggle
          label="Include Diagram"
          checked={includeDiagram}
          onChange={() => setIncludeDiagram(!includeDiagram)}
        />
        <Toggle
          label="Include Charts"
          checked={includeChart}
          onChange={() => setIncludeChart(!includeChart)}
        />
      </div>

      <motion.button
      onClick={handleSubmit}
        whileHover={!loading ? { scale: 1.02 } : {}}
        whileTap={!loading ? { scale: 0.95 } : {}}
        disabled={loading || uploading}
        className={`
    w-full mt-4
    py-3 rounded-xl
    font-semibold
    flex items-center justify-center gap-3
    transition
    ${loading
            ? "bg-gray-300 text-gray-600 cursor-not-allowed"
            : "bg-gradient-to-br from-white to-gray-200 text-black shadow-[0_15px_35px_rgba(0,0,0,0.4)]"
          }
  `}>
        {loading ? "Generating Notes..." : "✨ Generate Notes · 10 credits"}

      </motion.button>


     { loading && 
     <div className='mt-4 space-y-2'>

      <div className='w-full h-2 rounded-full bg-white/10 overflow-hidden'>
      <motion.div 
      initial={{width:0}}
      animate={{width : `${progress}%`}}
      transition={{ ease: "easeOut", duration: 0.6 }}
      className='h-full bg-gradient-to-r from-green-400 via-emerald-400 to-green-500'>

      </motion.div>
      
      </div>

      <div className='flex justify-between text-xs text-gray-300'>
        <span>{progressText}</span>
        <span>{progress}%</span>
      </div>
      <p className='text-xs text-gray-400 text-center'>
         This can take a minute or more. Please don’t close or refresh the page.
      </p>


      </div>}





    </motion.div>
  )
}


function Toggle({ label, checked, onChange }) {
  return (
    <div className='flex items-center gap-4 cursor-pointer select-none' onClick={onChange}>
      <motion.div
        animate={{
          backgroundColor: checked
            ? "rgba(34,197,94,0.35)"   // green when ON
            : "rgba(255,255,255,0.15)" // gray when OFF
        }}
        transition={{ duration: 0.25 }}
        className='relative w-12 h-6 rounded-full
          border border-white/20
          backdrop-blur-lg'

      >
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className=' absolute top-0.5
            h-5 w-5 rounded-full
            bg-white
            shadow-[0_5px_15px_rgba(0,0,0,0.5)]'
          style={{
            left: checked ? "1.6rem" : "0.25rem",
          }}

        >


        </motion.div>
      </motion.div>

      <span className={`text-sm transition-colors ${checked ? "text-green-300" : "text-gray-300"
        }`}>{label}</span>

    </div>
  )
}




export default TopicForm
