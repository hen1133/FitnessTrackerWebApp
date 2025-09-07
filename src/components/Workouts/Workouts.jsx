import React from 'react'
import Card from '../Card'

export default function Workouts(){
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <Card title="Log Workout">
        <form className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label">Exercise Name</label>
            <input className="input" type="text" placeholder="e.g., Running" />
          </div>
          <div>
            <label className="label">Sets</label>
            <input className="input" type="number" min="0" />
          </div>
          <div>
            <label className="label">Reps</label>
            <input className="input" type="number" min="0" />
          </div>
          <div>
            <label className="label">Duration (min)</label>
            <input className="input" type="number" min="0" />
          </div>
          <div>
            <label className="label">Calories</label>
            <input className="input" type="number" min="0" />
          </div>
          <button className="btn col-span-2">Save Workout</button>
        </form>
      </Card>
      <Card title="Your Workouts">
        <ul className="space-y-2">
          {['Running • 20 min','Bench Press • 3x10','Cycling • 30 min'].map((t,i)=>(
            <li key={i} className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-white/10">
              <span>{t}</span>
              <div className="flex gap-2">
                <button className="btn-outline">Edit</button>
                <button className="btn">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}