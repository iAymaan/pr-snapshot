const size = document.getElementById('size');
size.onchange = () => {
  document.getElementById('comparison').classList.toggle('mobile', size.value === 'mobile');
  for (const version of ['before', 'after']) {
    const source = `samples/${version}-${size.value}.png`;
    document.getElementById(version).src = source;
    document.getElementById(version + '-link').href = source;
  }
};
