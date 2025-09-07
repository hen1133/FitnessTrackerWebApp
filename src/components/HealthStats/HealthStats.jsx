import React from 'react'
import Card from '../Card'

export default function HealthStats(){
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <Card title="Update Health Metrics">
        <form className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Weight (kg)</label>
            <input className="input" type="number" min="0" />
          </div>
          <div>
            <label className="label">Waist (cm)</label>
            <input className="input" type="number" min="0" />
          </div>
          <div className="col-span-2">
            <label className="label">BMI (auto)</label>
            <input className="input" type="text" disabled value="—" />
          </div>
          <button className="btn col-span-2">Save Metrics</button>
        </form>
      </Card>
      <Card title="Trends">
        <div className="h-56 flex items-center justify-center opacity-70">
          Charts placeholder
        </div>
      </Card>
    </div>
  )
}