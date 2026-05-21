package ma.nexshop.dao.article;

import ma.nexshop.dao.DatabaseManager;
import ma.nexshop.service.model.Categorie;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CategorieDao {
    public List<Categorie> findAll() {
        List<Categorie> list = new ArrayList<>();
        try (Connection con = DatabaseManager.getInstance().getConnection();
             ResultSet rs = con.createStatement().executeQuery("SELECT * FROM categories ORDER BY nom")) {
            while (rs.next())
                list.add(new Categorie(rs.getLong("id"), rs.getString("nom"), rs.getString("description")));
        } catch (SQLException e) { e.printStackTrace(); }
        return list;
    }
}
