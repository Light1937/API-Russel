async function api(method, url, body) {
  var reponse = await fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  var data = await reponse.json().catch(function () { return {}; });
  if (!reponse.ok) {
    alert(data.message || 'Une erreur est survenue');
    throw new Error(data.message);
  }
  return data;
}
