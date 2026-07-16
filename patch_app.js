import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf8');

const stripeHookCode = `  // Handle Stripe Checkout Redirect
  useEffect(() => {
    if (window.location.pathname === '/checkout-success') {
      const urlParams = new URLSearchParams(window.location.search);
      const plan = urlParams.get('plan');
      const period = urlParams.get('period');
      const userId = urlParams.get('userId');
      
      if (plan && period && userId && authSession?.uid === userId) {
        setIsAuthLoading(true);
        fetch('/api/stripe/simulate-success', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, plan, period, userEmail: authSession.email })
        })
        .then(() => fetchUserProfile(userId))
        .then(profile => {
          if (profile) setUserProfile(profile);
          window.history.replaceState({}, '', '/');
          setActiveTab('billing');
        })
        .catch(console.error)
        .finally(() => setIsAuthLoading(false));
      } else if (authSession) {
         window.history.replaceState({}, '', '/');
      }
    }
  }, [authSession]);

  // Listen to secure Firebase Auth sessions`;

code = code.replace('  // Listen to secure Firebase Auth sessions', stripeHookCode);
fs.writeFileSync('src/App.tsx', code);
