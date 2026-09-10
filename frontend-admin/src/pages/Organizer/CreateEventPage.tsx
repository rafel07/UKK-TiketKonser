import { useState } from 'react';

export function CreateEventPage() {
  const [form, setForm] = useState({
    eventName: '',
    slug: '',
    category: 'Konser Musik',
    venue: '',
    city: 'Jakarta',
    date: '2026-10-10',
    startTime: '19:00',
    endTime: '22:00',
    description: '',
  });

  const updateField = (field: string, value: string) => setForm((current) => ({ ...current, [field]: value }));

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h2 style={{ marginBottom: 20 }}>Create Event</h2>

      <div className="glass-card" style={{ display: 'grid', gap: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div><label className="form-label">Event Name</label><input className="form-control" value={form.eventName} onChange={(e) => updateField('eventName', e.target.value)} /></div>
          <div><label className="form-label">Slug</label><input className="form-control" value={form.slug} onChange={(e) => updateField('slug', e.target.value)} /></div>
          <div><label className="form-label">Category</label><select className="form-control" value={form.category} onChange={(e) => updateField('category', e.target.value)}>
            <option>Konser Musik</option>
            <option>Festival</option>
            <option>Seminar</option>
            <option>Olahraga</option>
            <option>Atraksi</option>
          </select></div>
          <div><label className="form-label">City</label><input className="form-control" value={form.city} onChange={(e) => updateField('city', e.target.value)} /></div>
        </div>

        <div>
          <label className="form-label">Description</label>
          <textarea className="form-control" rows={5} value={form.description} onChange={(e) => updateField('description', e.target.value)} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <div><label className="form-label">Date</label><input type="date" className="form-control" value={form.date} onChange={(e) => updateField('date', e.target.value)} /></div>
          <div><label className="form-label">Start Time</label><input type="time" className="form-control" value={form.startTime} onChange={(e) => updateField('startTime', e.target.value)} /></div>
          <div><label className="form-label">End Time</label><input type="time" className="form-control" value={form.endTime} onChange={(e) => updateField('endTime', e.target.value)} /></div>
        </div>

        <div>
          <label className="form-label">Venue</label>
          <input className="form-control" value={form.venue} onChange={(e) => updateField('venue', e.target.value)} />
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          <h3>Ticket Types</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div><label className="form-label">VIP Ring Side</label><input className="form-control" defaultValue="Rp2.500.000" /></div>
            <div><label className="form-label">Quantity</label><input className="form-control" defaultValue="100" /></div>
            <div><label className="form-label">Status</label><input className="form-control" defaultValue="Active" /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div><label className="form-label">Tribune A</label><input className="form-control" defaultValue="Rp200.000" /></div>
            <div><label className="form-label">Quantity</label><input className="form-control" defaultValue="500" /></div>
            <div><label className="form-label">Status</label><input className="form-control" defaultValue="Active" /></div>
          </div>
        </div>

        <button className="btn btn-primary" style={{ width: 180 }}>Submit Event</button>
      </div>
    </div>
  );
}
