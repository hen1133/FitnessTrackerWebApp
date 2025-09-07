import React from 'react'
import Card from '../Card'

export default function Goals(){
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <Card title="Create Goal">
        <form className="space-y-3">
          <div>
            <label className="label">Goal Description</label>
            <input className="input" type="text" placeholder="Lose 3kg in 1 month" />
          </div>
          <div>
            <label className="label">Deadline</label>
            <input className="input" type="date" />
          </div>
          <button className="btn">Add Goal</button>
        </form>
      </Card>
      <Card title="Your Goals">
        <div className="space-y-3">
          {[
            {desc:'Run 5km under 30min', progress:60},
            {desc:'Lose 3kg in 1 month', progress:35},
          ].map((g,i)=>(
            <div key={i} className="p-3 rounded-xl bg-skyBrand/10">
              <div className="flex justify-between mb-1">
                <span>{g.desc}</span><span>{g.progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/10 overflow-hidden">
                <div className="h-2 bg-skyBrand" style={{width: g.progress + '%'}}/>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}