// Bootstrap: mount the GBA component into the host element

(function() {
  console.log('[app.js] script executing');

  var host = document.getElementById('gba-host');
  console.log('[app.js] gba-host element:', host ? 'found' : 'NOT FOUND');

  if (!host) {
    console.error('[app.js] gba-host not found!');
    return;
  }

  function doMount() {
    var GBAComponent = window.GBAComponent;
    console.log('[app.js] GBAComponent:', typeof GBAComponent);
    console.log('[app.js] mount:', typeof GBAComponent && GBAComponent.mount);

    if (!GBAComponent) {
      document.body.insertAdjacentHTML('beforeend',
        '<div style="position:fixed;bottom:10px;left:10px;background:red;color:white;padding:10px;font-size:12px;z-index:9999">GBAComponent not found on window!</div>'
      );
      return;
    }

    try {
      GBAComponent.mount(host);
      console.log('[app.js] mount() succeeded');
    } catch(err) {
      console.error('[app.js] mount error:', err.name, err.message);
      console.error('[app.js] stack:', err.stack);
      document.body.insertAdjacentHTML('beforeend',
        '<div style="position:fixed;bottom:10px;left:10px;background:red;color:white;padding:10px;font-size:12px;z-index:9999">Mount Error: ' + err.name + ': ' + err.message + '</div>'
      );
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', doMount);
  } else {
    doMount();
  }

  // App-level modal event listeners
  document.getElementById('modal-close').addEventListener('click', function() {
    document.getElementById('modal-overlay').classList.add('hidden');
  });
  document.getElementById('modal-overlay').addEventListener('click', function(e) {
    if (e.target === document.getElementById('modal-overlay')) {
      document.getElementById('modal-overlay').classList.add('hidden');
    }
  });
})();
