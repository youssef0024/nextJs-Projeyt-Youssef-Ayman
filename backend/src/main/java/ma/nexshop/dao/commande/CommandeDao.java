package ma.nexshop.dao.commande;

import ma.nexshop.dao.DatabaseManager;
import ma.nexshop.service.model.*;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CommandeDao {
    private static final String CMD_SQL =
        "SELECT c.*, cl.nom AS cl_nom, cl.prenom AS cl_prenom, cl.email AS cl_email " +
        "FROM commandes c JOIN clients cl ON c.client_id=cl.id";

    private Commande mapCmd(ResultSet rs) throws SQLException {
        Commande c = new Commande();
        c.setId(rs.getLong("id")); c.setClientId(rs.getLong("client_id"));
        c.setClientNom(rs.getString("cl_prenom") + " " + rs.getString("cl_nom"));
        c.setClientEmail(rs.getString("cl_email"));
        c.setReference(rs.getString("reference")); c.setStatut(rs.getString("statut"));
        c.setAdresseLivraison(rs.getString("adresse_livraison")); c.setTotal(rs.getDouble("total"));
        c.setNoteClient(rs.getString("note_client")); c.setNoteAdmin(rs.getString("note_admin"));
        Timestamp dc = rs.getTimestamp("date_commande"); if (dc != null) c.setDateCommande(dc.toLocalDateTime());
        Timestamp dm = rs.getTimestamp("date_maj");      if (dm != null) c.setDateMaj(dm.toLocalDateTime());
        return c;
    }

    private LigneCommande mapLigne(ResultSet rs) throws SQLException {
        LigneCommande lc = new LigneCommande();
        lc.setId(rs.getLong("id")); lc.setCommandeId(rs.getLong("commande_id"));
        lc.setProduitId(rs.getLong("produit_id")); lc.setNomProduit(rs.getString("nom_produit"));
        lc.setQuantite(rs.getInt("quantite")); lc.setPrixUnitaire(rs.getDouble("prix_unitaire"));
        return lc;
    }

    private HistoriqueStatut mapHist(ResultSet rs) throws SQLException {
        HistoriqueStatut h = new HistoriqueStatut();
        h.setId(rs.getLong("id")); h.setCommandeId(rs.getLong("commande_id"));
        h.setStatut(rs.getString("statut")); h.setCommentaire(rs.getString("commentaire"));
        h.setAdminId(rs.getObject("admin_id") != null ? rs.getLong("admin_id") : null);
        h.setAdminNom(rs.getString("admin_nom"));
        Timestamp ts = rs.getTimestamp("created_at"); if (ts != null) h.setCreatedAt(ts.toLocalDateTime());
        return h;
    }

    private List<LigneCommande> loadLignes(Connection con, Long cmdId) throws SQLException {
        List<LigneCommande> list = new ArrayList<>();
        PreparedStatement ps = con.prepareStatement("SELECT * FROM lignes_commande WHERE commande_id=?");
        ps.setLong(1, cmdId);
        ResultSet rs = ps.executeQuery();
        while (rs.next()) list.add(mapLigne(rs));
        return list;
    }

    private List<HistoriqueStatut> loadHistorique(Connection con, Long cmdId) throws SQLException {
        List<HistoriqueStatut> list = new ArrayList<>();
        PreparedStatement ps = con.prepareStatement(
            "SELECT h.*, CONCAT(a.prenom,' ',a.nom) AS admin_nom FROM historique_statuts h " +
            "LEFT JOIN admins a ON h.admin_id=a.id WHERE h.commande_id=? ORDER BY h.created_at");
        ps.setLong(1, cmdId);
        ResultSet rs = ps.executeQuery();
        while (rs.next()) list.add(mapHist(rs));
        return list;
    }

    public List<Commande> findAll() {
        List<Commande> list = new ArrayList<>();
        try (Connection con = DatabaseManager.getInstance().getConnection();
             ResultSet rs = con.createStatement().executeQuery(CMD_SQL + " WHERE c.statut!='PANIER' ORDER BY c.date_commande DESC")) {
            while (rs.next()) { Commande c = mapCmd(rs); c.setLignes(loadLignes(con, c.getId())); list.add(c); }
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }

    public List<Commande> findByStatut(String statut) {
        List<Commande> list = new ArrayList<>();
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(CMD_SQL + " WHERE c.statut=? ORDER BY c.date_commande DESC")) {
            ps.setString(1, statut);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) { Commande c = mapCmd(rs); c.setLignes(loadLignes(con, c.getId())); list.add(c); }
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }

    public List<Commande> findByClient(Long clientId) {
        List<Commande> list = new ArrayList<>();
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(CMD_SQL + " WHERE c.client_id=? AND c.statut!='PANIER' ORDER BY c.date_commande DESC")) {
            ps.setLong(1, clientId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) { Commande c = mapCmd(rs); c.setLignes(loadLignes(con, c.getId())); list.add(c); }
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }

    public Commande findById(Long id) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(CMD_SQL + " WHERE c.id=?")) {
            ps.setLong(1, id);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                Commande c = mapCmd(rs);
                c.setLignes(loadLignes(con, c.getId()));
                c.setHistorique(loadHistorique(con, c.getId()));
                return c;
            }
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    public Commande findPanier(Long clientId) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(CMD_SQL + " WHERE c.client_id=? AND c.statut='PANIER' LIMIT 1")) {
            ps.setLong(1, clientId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                Commande c = mapCmd(rs);
                c.setLignes(loadLignes(con, c.getId()));
                return c;
            }
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    public Long save(Commande cmd) {
        String ref = "NX-" + java.time.Year.now().getValue() + "-" + String.format("%04d", (int)(Math.random()*9999+1));
        String sql = "INSERT INTO commandes(client_id,reference,statut,adresse_livraison,total,note_client) VALUES(?,?,?,?,?,?)";
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setLong(1, cmd.getClientId()); ps.setString(2, ref);
            ps.setString(3, cmd.getStatut() != null ? cmd.getStatut() : "PANIER");
            ps.setString(4, cmd.getAdresseLivraison());
            ps.setDouble(5, cmd.getTotal() != null ? cmd.getTotal() : 0.0);
            ps.setString(6, cmd.getNoteClient());
            ps.executeUpdate();
            ResultSet k = ps.getGeneratedKeys();
            if (k.next()) return k.getLong(1);
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    public void changerStatut(Long cmdId, String statut, String commentaire, Long adminId) {
        try (Connection con = DatabaseManager.getInstance().getConnection()) {
            con.setAutoCommit(false);
            PreparedStatement ps1 = con.prepareStatement("UPDATE commandes SET statut=? WHERE id=?");
            ps1.setString(1, statut); ps1.setLong(2, cmdId); ps1.executeUpdate();
            PreparedStatement ps2 = con.prepareStatement(
                "INSERT INTO historique_statuts(commande_id,statut,commentaire,admin_id) VALUES(?,?,?,?)");
            ps2.setLong(1, cmdId); ps2.setString(2, statut);
            ps2.setString(3, commentaire); ps2.setObject(4, adminId);
            ps2.executeUpdate();
            if ("CONFIRMEE".equals(statut)) {
                PreparedStatement ps3 = con.prepareStatement(
                    "UPDATE commandes c SET c.total=(SELECT COALESCE(SUM(lc.quantite*lc.prix_unitaire),0) " +
                    "FROM lignes_commande lc WHERE lc.commande_id=c.id) WHERE c.id=?");
                ps3.setLong(1, cmdId); ps3.executeUpdate();
            }
            con.commit();
        } catch (SQLException e) { e.printStackTrace(); }
    }

    public void updateNoteAdmin(Long cmdId, String note) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("UPDATE commandes SET note_admin=? WHERE id=?")) {
            ps.setString(1, note); ps.setLong(2, cmdId); ps.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
    }

    public void addLigne(Long cmdId, Long produitId, String nomProduit, int qte, double prix) {
        try (Connection con = DatabaseManager.getInstance().getConnection()) {
            PreparedStatement chk = con.prepareStatement(
                "SELECT id,quantite FROM lignes_commande WHERE commande_id=? AND produit_id=?");
            chk.setLong(1, cmdId); chk.setLong(2, produitId);
            ResultSet rs = chk.executeQuery();
            if (rs.next()) {
                PreparedStatement upd = con.prepareStatement("UPDATE lignes_commande SET quantite=? WHERE id=?");
                upd.setInt(1, rs.getInt("quantite") + qte); upd.setLong(2, rs.getLong("id")); upd.executeUpdate();
            } else {
                PreparedStatement ins = con.prepareStatement(
                    "INSERT INTO lignes_commande(commande_id,produit_id,nom_produit,quantite,prix_unitaire) VALUES(?,?,?,?,?)");
                ins.setLong(1, cmdId); ins.setLong(2, produitId); ins.setString(3, nomProduit);
                ins.setInt(4, qte); ins.setDouble(5, prix); ins.executeUpdate();
            }
        } catch (SQLException e) { e.printStackTrace(); }
    }

    public void updateLigne(Long ligneId, int qte) {
        String sql = qte <= 0 ? "DELETE FROM lignes_commande WHERE id=?" : "UPDATE lignes_commande SET quantite=? WHERE id=?";
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            if (qte <= 0) ps.setLong(1, ligneId);
            else { ps.setInt(1, qte); ps.setLong(2, ligneId); }
            ps.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
    }

    public void deleteLigne(Long ligneId) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("DELETE FROM lignes_commande WHERE id=?")) {
            ps.setLong(1, ligneId); ps.executeUpdate();
        } catch (SQLException e) { e.printStackTrace(); }
    }

    public int countByStatut(String statut) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT COUNT(*) FROM commandes WHERE statut=?")) {
            ps.setString(1, statut);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt(1);
        } catch (SQLException e) { e.printStackTrace(); }
        return 0;
    }

    public double chiffreAffaires() {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             ResultSet rs = con.createStatement().executeQuery(
                "SELECT COALESCE(SUM(total),0) FROM commandes WHERE statut='LIVREE'")) {
            if (rs.next()) return rs.getDouble(1);
        } catch (SQLException e) { e.printStackTrace(); }
        return 0;
    }
}
