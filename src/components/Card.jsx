import React from 'react'
export default function Card({title, children, actions}){
  return (
    <section className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">{title}</h3>
        {actions}
      </div>
      <div>{children}</div>
    </section>
  )
}