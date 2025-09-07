import React from 'react'
import Card from '../../components/Card'

export default function Users(){
  return (
    <Card title="Admin • Users">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left">
            <th className="py-2">Name</th>
            <th>Email</th>
            <th>Role</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {[
            {name:'Lina', email:'lina@example.com', role:'user'},
            {name:'Admin', email:'admin@example.com', role:'admin'},
          ].map((u,i)=>(
            <tr key={i} className="border-t border-black/10">
              <td className="py-2">{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td className="text-right">
                <button className="btn-outline">Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}