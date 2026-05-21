package ma.nexshop.dao.article;

import ma.nexshop.dao.DatabaseManager;
import ma.nexshop.service.model.Produit;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ProduitDao {
    private static final String BASE =
        "SELECT p.*, c.nom AS cat_nom FROM produits p LEFT JOIN categories c ON p.categorie_id=c.id";

    private Produit map(ResultSet rs) throws SQLException {
        Produit p = new Produit();
        p.setId(rs.getLong("id"));
        p.setCategorieId(rs.getObject("categorie_id") != null ? rs.getLong("categorie_id") : null);
        p.setCategorieNom(rs.getString("cat_nom"));
        p.setReference(rs.getString("reference")); p.setNom(rs.getString("nom"));
        p.setDescription(rs.getString("description")); p.setPrix(rs.getDouble("prix"));
        p.setStock(rs.getInt("stock")); p.setStockMin(rs.getInt("stock_min"));
        Date d = rs.getDate("date_expiration");
        if (d != null) p.setDateExpiration(d.toLocalDate());
        p.setActif(rs.getBoolean("actif"));
        Timestamp ts = rs.getTimestamp("created_at");
        if (ts != null) p.setCreatedAt(ts.toLocalDateTime());
        return p;
    }

    public List<Produit> findAll() {
        List<Produit> list = new ArrayList<>();
        try (Connection con = DatabaseManager.getInstance().getConnection();
             ResultSet rs = con.createStatement().executeQuery(BASE + " ORDER BY p.nom")) {
            while (rs.next()) list.add(map(rs));
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }

    public List<Produit> findActifs() {
        List<Produit> list = new ArrayList<>();
        try (Connection con = DatabaseManager.getInstance().getConnection();
             ResultSet rs = con.createStatement().executeQuery(BASE + " WHERE p.actif=1 AND p.stock>0 ORDER BY p.nom")) {
            while (rs.next()) list.add(map(rs));
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }

    public Produit findById(Long id) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(BASE + " WHERE p.id=?")) {
            ps.setLong(1, id);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return map(rs);
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    public List<Produit> search(String q, Long catId, Double pMin, Double pMax) {
        List<Produit> list = new ArrayList<>();
        StringBuilder sql = new StringBuilder(BASE + " WHERE p.actif=1");
        List<Object> params = new ArrayList<>();
        if (q != null && !q.isBlank()) { sql.append(" AND (p.nom LIKE ? OR p.reference LIKE ?)"); params.add("%"+q.trim()+"%"); params.add("%"+q.trim()+"%"); }
        if (catId != null) { sql.append(" AND p.categorie_id=?"); params.add(catId); }
        if (pMin  != null) { sql.append(" AND p.prix>=?"); params.add(pMin); }
        if (pMax  != null) { sql.append(" AND p.prix<=?"); params.add(pMax); }
        sql.append(" ORDER BY p.nom");
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                Object v = params.get(i);
                if (v instanceof String s) ps.setString(i+1, s);
                else if (v instanceof Double d) ps.setDouble(i+1, d);
                else if (v instanceof Long l) ps.setLong(i+1, l);
            }
            ResultSet rs = ps.executeQuery();
            while (rs.next()) list.add(map(rs));
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }

    public List<Produit> findStockBas() {
        List<Produit> list = new ArrayList<>();
        try (Connection con = DatabaseManager.getInstance().getConnection();
             ResultSet rs = con.createStatement().executeQuery(
                BASE + " WHERE p.actif=1 AND p.stock <= p.stock_min ORDER BY p.stock")) {
            while (rs.next()) list.add(map(rs));
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }

    public void save(Produit p) {
        String sql = "INSERT INTO produits(categorie_id,reference,nom,description,prix,stock,stock_min,date_expiration,actif) VALUES(?,?,?,?,?,?,?,?,1)";
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setObject(1, p.getCategorieId()); ps.setString(2, p.getReference());
            ps.setString(3, p.getNom()); ps.setString(4, p.getDescription());
            ps.setDouble(5, p.getPrix()); ps.setInt(6, p.getStock());
            ps.setInt(7, p.getStockMin() != null ? p.getStockMin() : 5);
            ps.setDate(8, p.getDateExpiration() != null ? Date.valueOf(p.getDateExpiration()) : null);
            ps.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
    }

    public void update(Produit p) {
        String sql = "UPDATE produits SET categorie_id=?,nom=?,description=?,prix=?,stock=?,stock_min=?,date_expiration=?,actif=? WHERE id=?";
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setObject(1, p.getCategorieId()); ps.setString(2, p.getNom());
            ps.setString(3, p.getDescription()); ps.setDouble(4, p.getPrix());
            ps.setInt(5, p.getStock()); ps.setInt(6, p.getStockMin() != null ? p.getStockMin() : 5);
            ps.setDate(7, p.getDateExpiration() != null ? Date.valueOf(p.getDateExpiration()) : null);
            ps.setBoolean(8, p.isActif()); ps.setLong(9, p.getId());
            ps.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
    }

    public void updateStock(Long id, int delta) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("UPDATE produits SET stock=stock+? WHERE id=?")) {
            ps.setInt(1, delta); ps.setLong(2, id); ps.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
    }

    public void delete(Long id) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("UPDATE produits SET actif=0 WHERE id=?")) {
            ps.setLong(1, id); ps.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
    }

    public int countActifs() {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             ResultSet rs = con.createStatement().executeQuery("SELECT COUNT(*) FROM produits WHERE actif=1")) {
            if (rs.next()) return rs.getInt(1);
        } catch (SQLException e) { e.printStackTrace(); }
        return 0;
    }
}
