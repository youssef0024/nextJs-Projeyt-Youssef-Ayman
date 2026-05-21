package ma.nexshop.dao.user;

import ma.nexshop.dao.DatabaseManager;
import ma.nexshop.service.model.Client;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ClientDao {
    private Client map(ResultSet rs) throws SQLException {
        Client c = new Client();
        c.setId(rs.getLong("id"));
        c.setNom(rs.getString("nom")); c.setPrenom(rs.getString("prenom"));
        c.setEmail(rs.getString("email")); c.setPassword(rs.getString("password"));
        c.setTelephone(rs.getString("telephone")); c.setAdresse(rs.getString("adresse"));
        c.setActif(rs.getBoolean("actif"));
        Timestamp ts = rs.getTimestamp("created_at");
        if (ts != null) c.setCreatedAt(ts.toLocalDateTime());
        return c;
    }

    public Client findByEmail(String email) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT * FROM clients WHERE email=? AND actif=1")) {
            ps.setString(1, email);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return map(rs);
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    public Client findById(Long id) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT * FROM clients WHERE id=?")) {
            ps.setLong(1, id);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return map(rs);
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    public List<Client> findAll() {
        List<Client> list = new ArrayList<>();
        try (Connection con = DatabaseManager.getInstance().getConnection();
             ResultSet rs = con.createStatement().executeQuery("SELECT * FROM clients ORDER BY nom")) {
            while (rs.next()) list.add(map(rs));
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }

    public Long save(Client c) {
        String sql = "INSERT INTO clients(nom,prenom,email,password,telephone,adresse) VALUES(?,?,?,?,?,?)";
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, c.getNom()); ps.setString(2, c.getPrenom());
            ps.setString(3, c.getEmail()); ps.setString(4, c.getPassword());
            ps.setString(5, c.getTelephone()); ps.setString(6, c.getAdresse());
            ps.executeUpdate();
            ResultSet k = ps.getGeneratedKeys();
            if (k.next()) return k.getLong(1);
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    public boolean emailExists(String email) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT id FROM clients WHERE email=?")) {
            ps.setString(1, email);
            return ps.executeQuery().next();
        } catch (SQLException e) { e.printStackTrace(); }
        return false;
    }
}
