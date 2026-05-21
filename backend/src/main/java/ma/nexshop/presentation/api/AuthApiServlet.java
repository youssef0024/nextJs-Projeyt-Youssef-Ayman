package ma.nexshop.presentation.api;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import ma.nexshop.service.NexShopService;
import ma.nexshop.service.model.*;
import ma.nexshop.util.JsonUtil;
import java.io.IOException;
import java.util.Map;

@WebServlet(urlPatterns = {
    "/api/auth/login-client",
    "/api/auth/login-admin",
    "/api/auth/register",
    "/api/auth/me-client",
    "/api/auth/me-admin"
})
public class AuthApiServlet extends HttpServlet {
    private final NexShopService service = new NexShopService();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String uri = req.getRequestURI();
        Map<String,Object> body = JsonUtil.readBodyAsMap(req);

        if (uri.endsWith("login-client")) {
            String email = (String) body.get("email");
            String pwd   = (String) body.get("password");
            Client c = service.loginClient(email, pwd);
            if (c != null) {
                c.setPassword(null); // never send password
                JsonUtil.ok(resp, Map.of(
                    "clientId",    c.getId(),
                    "nomComplet",  c.getNomComplet(),
                    "email",       c.getEmail(),
                    "telephone",   c.getTelephone() != null ? c.getTelephone() : "",
                    "adresse",     c.getAdresse()   != null ? c.getAdresse()   : ""
                ));
            } else {
                JsonUtil.error(resp, 401, "Email ou mot de passe incorrect");
            }

        } else if (uri.endsWith("login-admin")) {
            String email = (String) body.get("email");
            String pwd   = (String) body.get("password");
            Admin a = service.loginAdmin(email, pwd);
            if (a != null) {
                a.setPassword(null);
                JsonUtil.ok(resp, Map.of(
                    "adminId",    a.getId(),
                    "nomComplet", a.getNomComplet(),
                    "email",      a.getEmail(),
                    "role",       a.getRole()
                ));
            } else {
                JsonUtil.error(resp, 401, "Identifiants admin incorrects");
            }

        } else if (uri.endsWith("register")) {
            String email = (String) body.get("email");
            if (service.emailExists(email)) {
                JsonUtil.error(resp, 409, "Cet email est déjà utilisé");
                return;
            }
            Client c = new Client();
            c.setNom((String) body.get("nom")); c.setPrenom((String) body.get("prenom"));
            c.setEmail(email); c.setPassword((String) body.get("password"));
            c.setTelephone((String) body.get("telephone")); c.setAdresse((String) body.get("adresse"));
            Long id = service.inscrireClient(c);
            if (id != null) {
                JsonUtil.created(resp, Map.of(
                    "clientId",   id,
                    "nomComplet", c.getPrenom() + " " + c.getNom(),
                    "email",      email
                ));
            } else {
                JsonUtil.error(resp, 500, "Erreur lors de l'inscription");
            }
        }
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String uri = req.getRequestURI();
        if (uri.endsWith("me-client")) {
            String idHeader = req.getHeader("X-Client-Id");
            if (idHeader == null) { JsonUtil.error(resp, 401, "Non authentifié"); return; }
            Client c = service.getClientById(Long.parseLong(idHeader));
            if (c != null) { c.setPassword(null); JsonUtil.ok(resp, c); }
            else JsonUtil.error(resp, 404, "Client introuvable");
        }
    }
}
