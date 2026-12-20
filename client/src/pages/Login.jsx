
function Login() {
  return (
    <div className="auth-container">
      <h1>Welcome Back!</h1>
      <p>Login to your Smart Study Planner</p>

      <form>
        <input
          type="email"
          placeholder="Enter your email"
          required
        />

        <input
          type="password"
          placeholder="Enter your password"
          required
        />

        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;
