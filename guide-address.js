(() => {
  const to = new URL(document.getElementById('destination').href);
  if (!to.hash) to.hash = location.hash;
  for (const [name, value] of new URLSearchParams(location.search)) {
    if (!to.searchParams.has(name)) to.searchParams.set(name, value);
  }
  location.replace(to.href);
})();
