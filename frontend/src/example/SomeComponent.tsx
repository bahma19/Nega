import { AuthProvider } from '../hooks/useAuth';

function App() {
  return (
    <AuthProvider>
      {/* The rest of your app components */}
    </AuthProvider>
  );
}

export default App;