import AuthenticatedApp from "./AuthenticatedApp";
import { useAuth } from "./context/auth";
import UnauthenticatedApp from "./UnauthenticatedApp";

function App() {
  const { user, isLoading } = useAuth();

  return (
    isLoading
    ? <h2>Cargando...</h2>
    : user
      ? <AuthenticatedApp />
      : <UnauthenticatedApp />
  );
}

export default App;
