module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const prompt = req.body?.prompt;
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 3000) {
    return res.status(400).json({ error: 'Некорректное описание образа.' });
  }
  if (!process.env.FAL_KEY) return res.status(503).json({ error: 'Рисование пока не подключено.' });
  try {
    const response = await fetch('https://fal.run/fal-ai/flux/schnell', {
      method: 'POST',
      headers: { Authorization: 'Key ' + process.env.FAL_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, image_size: { width: 768, height: 1024 }, num_images: 1 })
    });
    if (!response.ok) throw new Error('fal ' + response.status);
    const result = await response.json();
    const url = result.images?.[0]?.url;
    if (!url) throw new Error('Empty image result');
    return res.status(200).json({ url });
  } catch (error) {
    console.error('Reflection generation:', error.message);
    return res.status(502).json({ error: 'Образ пока не получился. Можно попробовать ещё раз.' });
  }
};
