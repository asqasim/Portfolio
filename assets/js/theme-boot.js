try { document.documentElement.dataset.theme = localStorage.getItem('pf-theme') || 'light' } catch (e) { document.documentElement.dataset.theme = 'light' }
