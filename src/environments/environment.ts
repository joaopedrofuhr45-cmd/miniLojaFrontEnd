/** Em dev, `/api` passa pelo proxy.conf.json e vai para o Spring Boot em http://localhost:8080 (sem CORS). */
export const environment = {
  production: false,
  apiUrl: '/api',
  /** Client ID "Web" do Google Cloud (não é segredo). Vazio = esconde o botão "Entrar com Google". */
  googleClientId: '',
};
