package ma.nexshop.presentation.api;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import ma.nexshop.service.NexShopService;
import ma.nexshop.service.model.Commande;
import ma.nexshop.util.JsonUtil;
import ma.nexshop.util.PdfUtil;
import java.io.IOException;
import java.util.Map;

@WebServlet("/api/commandes/*")
public class CommandeApiServlet extends HttpServlet {
    private final NexShopService service = new NexShopService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String path = req.getPathInfo(); // null | /123 | /123/facture | /client | /admin

        // GET /api/commandes/client — mes commandes (client)
        if ("/client".equals(path)) {
            String clientIdH = req.getHeader("X-Client-Id");
            if (clientIdH == null) { JsonUtil.error(resp, 401, "Non authentifié"); return; }
            JsonUtil.ok(resp, service.getCommandesClient(Long.parseLong(clientIdH)));
            return;
        }

        // GET /api/commandes/admin — toutes commandes (admin)
        if ("/admin".equals(path)) {
            String statut = req.getParameter("statut");
            JsonUtil.ok(resp, statut != null && !statut.isBlank()
                ? service.getCommandesByStatut(statut)
                : service.getAllCommandes());
            return;
        }

        // GET /api/commandes/panier — panier du client
        if ("/panier".equals(path)) {
            String clientIdH = req.getHeader("X-Client-Id");
            if (clientIdH == null) { JsonUtil.error(resp, 401, "Non authentifié"); return; }
            Commande panier = service.getPanier(Long.parseLong(clientIdH));
            JsonUtil.ok(resp, panier != null ? panier : Map.of());
            return;
        }

        // GET /api/commandes/stats — dashboard stats (admin)
        if ("/stats".equals(path)) {
            JsonUtil.ok(resp, Map.of(
                "nbProduits",    service.countProduits(),
                "nbClients",     service.countClients(),
                "nbEnAttente",   service.countEnAttente(),
                "nbExpediees",   service.countExpediees(),
                "chiffreAff",    service.chiffreAffaires(),
                "stockBas",      service.getStockBas()
            ));
            return;
        }

        if (path != null && path.length() > 1) {
            String[] parts = path.substring(1).split("/");
            Long id = Long.parseLong(parts[0]);

            // GET /api/commandes/123/facture — download PDF
            if (parts.length == 2 && "facture".equals(parts[1])) {
                Commande cmd = service.getCommandeById(id);
                if (cmd == null) { JsonUtil.error(resp, 404, "Commande introuvable"); return; }
                try {
                    PdfUtil.generateFacture(resp, cmd);
                } catch (com.itextpdf.text.DocumentException e) {
                    JsonUtil.error(resp, 500, "Erreur génération PDF");
                }
                return;
            }

            // GET /api/commandes/123
            Commande cmd = service.getCommandeById(id);
            if (cmd != null) JsonUtil.ok(resp, cmd);
            else JsonUtil.error(resp, 404, "Commande introuvable");
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String path = req.getPathInfo();

        // POST /api/commandes/panier/ajouter
        if ("/panier/ajouter".equals(path)) {
            String clientIdH = req.getHeader("X-Client-Id");
            if (clientIdH == null) { JsonUtil.error(resp, 401, "Non authentifié"); return; }
            Map<String,Object> body = JsonUtil.readBodyAsMap(req);
            Long produitId = ((Number) body.get("produitId")).longValue();
            int  qte       = body.get("quantite") != null ? ((Number) body.get("quantite")).intValue() : 1;
            service.ajouterAuPanier(Long.parseLong(clientIdH), produitId, qte);
            JsonUtil.ok(resp, Map.of("message", "Produit ajouté au panier"));
            return;
        }

        // POST /api/commandes/passer
        if ("/passer".equals(path)) {
            String clientIdH = req.getHeader("X-Client-Id");
            if (clientIdH == null) { JsonUtil.error(resp, 401, "Non authentifié"); return; }
            Map<String,Object> body = JsonUtil.readBodyAsMap(req);
            String adresse = (String) body.get("adresse");
            String note    = (String) body.get("note");
            service.passerCommande(Long.parseLong(clientIdH), adresse, note);
            JsonUtil.ok(resp, Map.of("message", "Commande passée avec succès"));
            return;
        }

        JsonUtil.error(resp, 404, "Endpoint introuvable");
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String path = req.getPathInfo();
        if (path == null) { JsonUtil.error(resp, 400, "Path manquant"); return; }
        String[] parts = path.substring(1).split("/");

        // PUT /api/commandes/123/statut — changer statut (admin)
        if (parts.length == 2 && "statut".equals(parts[1])) {
            Long adminId = req.getHeader("X-Admin-Id") != null ? Long.parseLong(req.getHeader("X-Admin-Id")) : null;
            Map<String,Object> body = JsonUtil.readBodyAsMap(req);
            service.changerStatut(Long.parseLong(parts[0]),
                (String) body.get("statut"),
                (String) body.get("commentaire"),
                adminId);
            JsonUtil.ok(resp, Map.of("message", "Statut mis à jour"));
            return;
        }

        // PUT /api/commandes/123/note-admin
        if (parts.length == 2 && "note-admin".equals(parts[1])) {
            Map<String,Object> body = JsonUtil.readBodyAsMap(req);
            service.updateNoteAdmin(Long.parseLong(parts[0]), (String) body.get("note"));
            JsonUtil.ok(resp, Map.of("message", "Note sauvegardée"));
            return;
        }

        // PUT /api/commandes/lignes/123 — modifier une ligne panier
        if (parts.length == 2 && "lignes".equals(parts[0])) {
            Map<String,Object> body = JsonUtil.readBodyAsMap(req);
            int qte = ((Number) body.get("quantite")).intValue();
            service.modifierLigne(Long.parseLong(parts[1]), qte);
            JsonUtil.ok(resp, Map.of("message", "Ligne mise à jour"));
            return;
        }

        JsonUtil.error(resp, 404, "Endpoint introuvable");
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String path = req.getPathInfo();
        if (path == null) { JsonUtil.error(resp, 400, "Path manquant"); return; }
        String[] parts = path.substring(1).split("/");

        // DELETE /api/commandes/lignes/123
        if (parts.length == 2 && "lignes".equals(parts[0])) {
            service.supprimerLigne(Long.parseLong(parts[1]));
            JsonUtil.noContent(resp);
            return;
        }

        JsonUtil.error(resp, 404, "Endpoint introuvable");
    }
}
