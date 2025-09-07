import React from 'react'
import Card from '../../components/Card'

export default function Moderation(){
  return (
    <Card title="Admin • Moderation">
      <ul className="space-y-3">
        {['Remove spam comment','Hide inappropriate post'].map((t,i)=>(
          <li key={i} className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-white/10">
            <span>{t}</span>
            <button className="btn">Action</button>
          </li>
        ))}
      </ul>
    </Card>
  )
}