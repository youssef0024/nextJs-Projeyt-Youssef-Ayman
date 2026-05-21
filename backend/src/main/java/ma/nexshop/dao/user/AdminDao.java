package ma.nexshop.dao.user;

import ma.nexshop.dao.DatabaseManager;
import ma.nexshop.service.model.Admin;
import java.sql.*;

public class AdminDao {
    private Admin map(ResultSet rs) throws SQLException {
        return new Admin(rs.getLong("id"), rs.getString("nom"), rs.getString("prenom"),
                rs.getString("email"), rs.getString("password"), rs.getString("role"));
    }

    public Admin findByEmail(String email) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT * FROM admins WHERE email=?")) {
            ps.setString(1, email);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return map(rs);
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }

    public Admin findById(Long id) {
        try (Connection con = DatabaseManager.getInstance().getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT * FROM admins WHERE id=?")) {
            ps.setLong(1, id);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return map(rs);
        } catch (SQLException e) { e.printStackTrace(); }
        return null;
    }
}
