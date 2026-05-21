package ma.nexshop.presentation.api;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import ma.nexshop.service.NexShopService;
import ma.nexshop.service.model.Produit;
import ma.nexshop.util.JsonUtil;
import java.io.IOException;
import java.time.LocalDate;
import java.util.Map;

@WebServlet("/api/produits/*")
public class ProduitApiServlet extends HttpServlet {
    private final NexShopService service = new NexShopService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String path = req.getPathInfo(); // null or /123

        if (path != null && path.length() > 1) {
            Long id = Long.parseLong(path.substring(1));
            Produit p = service.getProduitById(id);
            if (p != null) JsonUtil.ok(resp, p);
            else JsonUtil.error(resp, 404, "Produit introuvable");
            return;
        }

        // List with optional filters
        String mode  = req.getParameter("mode");  // "all" (admin) or default (front)
        String q     = req.getParameter("q");
        String catS  = req.getParameter("cat");
        String pMinS = req.getParameter("pMin");
        String pMaxS = req.getParameter("pMax");

        Long   catId = (catS  != null && !catS.isBlank())  ? Long.parseLong(catS)      : null;
        Double pMin  = (pMinS != null && !pMinS.isBlank()) ? Double.parseDouble(pMinS) : null;
        Double pMax  = (pMaxS != null && !pMaxS.isBlank()) ? Double.parseDouble(pMaxS) : null;

        if (q != null || catId != null || pMin != null || pMax != null) {
            JsonUtil.ok(resp, service.searchProduits(q, catId, pMin, pMax));
        } else if ("all".equals(mode)) {
            JsonUtil.ok(resp, service.getAllProduits());
        } else {
            JsonUtil.ok(resp, service.getProduitsFront());
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        Map<String,Object> body = JsonUtil.readBodyAsMap(req);
        Produit p = buildProduit(body);
        service.saveProduit(p);
        JsonUtil.created(resp, Map.of("message", "Produit créé"));
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String path = req.getPathInfo();
        if (path == null || path.length() <= 1) { JsonUtil.error(resp, 400, "ID manquant"); return; }
        Long id = Long.parseLong(path.substring(1));
        Map<String,Object> body = JsonUtil.readBodyAsMap(req);
        Produit p = buildProduit(body);
        p.setId(id);
        service.updateProduit(p);
        JsonUtil.ok(resp, Map.of("message", "Produit mis à jour"));
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String path = req.getPathInfo();
        if (path == null || path.length() <= 1) { JsonUtil.error(resp, 400, "ID manquant"); return; }
        service.deleteProduit(Long.parseLong(path.substring(1)));
        JsonUtil.noContent(resp);
    }

    private Produit buildProduit(Map<String,Object> body) {
        Produit p = new Produit();
        if (body.get("categorieId") != null) p.setCategorieId(((Number) body.get("categorieId")).longValue());
        if (body.get("reference")   != null) p.setReference((String) body.get("reference"));
        if (body.get("nom")         != null) p.setNom((String) body.get("nom"));
        if (body.get("description") != null) p.setDescription((String) body.get("description"));
        if (body.get("prix")        != null) p.setPrix(((Number) body.get("prix")).doubleValue());
        if (body.get("stock")       != null) p.setStock(((Number) body.get("stock")).intValue());
        if (body.get("stockMin")    != null) p.setStockMin(((Number) body.get("stockMin")).intValue());
        if (body.get("dateExpiration") != null && !((String)body.get("dateExpiration")).isBlank())
            p.setDateExpiration(LocalDate.parse((String) body.get("dateExpiration")));
        p.setActif(body.get("actif") == null || Boolean.TRUE.equals(body.get("actif")));
        return p;
    }
}
