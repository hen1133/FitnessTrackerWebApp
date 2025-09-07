import React from 'react'
import Card from '../Card'

export default function Community(){
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <Card title="Create Post">
        <form className="space-y-3">
          <textarea className="input h-28" placeholder="Share your progress..."></textarea>
          <input className="input" type="file" />
          <button className="btn">Post</button>
        </form>
      </Card>
      <Card title="Feed">
        <div className="space-y-3">
          {[
            {name:'Lina', text:'Smashed my cardio today!', likes:12},
            {name:'Omar', text:'3x10 bench PR!', likes:8},
          ].map((p,i)=>(
            <div key={i} className="p-3 rounded-xl bg-white dark:bg-white/10">
              <div className="font-semibold">{p.name}</div>
              <div className="opacity-80 mb-2">{p.text}</div>
              <div className="flex gap-2">
                <button className="btn-outline">Like ({p.likes})</button>
                <button className="btn-outline">Comment</button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}