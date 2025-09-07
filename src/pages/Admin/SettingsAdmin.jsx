import React from 'react'
import Card from '../../components/Card'

export default function AdminSettings(){
  return (
    <Card title="Admin • Settings">
      <form className="space-y-3 max-w-lg">
        <div className="flex items-center gap-3">
          <input id="privacy" type="checkbox" className="h-4 w-4"/>
          <label htmlFor="privacy">Enable strict privacy mode</label>
        </div>
        <div>
          <label className="label">Announcement</label>
          <textarea className="input h-24" placeholder="System-wide message..."></textarea>
        </div>
        <button className="btn">Save</button>
      </form>
    </Card>
  )
}