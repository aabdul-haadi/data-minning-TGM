const BASE =
    import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export async function predict(features, model_name = 'Random Forest') {
    const res = await fetch(`${BASE}/api/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({...features, model_name })
    })
    if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || 'API error')
    }
    return res.json()
}

export async function getOverview() {
    const res = await fetch(`${BASE}/api/overview`)
    if (!res.ok) throw new Error('Failed to fetch overview')
    return res.json()
}