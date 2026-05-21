package ma.nexshop.dao;

import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

public class DatabaseManager {
    private static final String CONF = "database.properties";
    private static final Properties cfg = new Properties();
    private static DatabaseManager instance;

    private DatabaseManager() {
        try {
            cfg.load(getClass().getClassLoader().getResourceAsStream(CONF));
            Class.forName(cfg.getProperty("database.driver"));
        } catch (ClassNotFoundException | IOException e) {
            throw new RuntimeException("DB init error", e);
        }
    }

    public static synchronized DatabaseManager getInstance() {
        if (instance == null) instance = new DatabaseManager();
        return instance;
    }

    public Connection getConnection() throws SQLException {
        return DriverManager.getConnection(
            cfg.getProperty("database.url"),
            cfg.getProperty("database.username"),
            cfg.getProperty("database.password"));
    }
}
