-- ================================================================
--  NexShop Database — init.sql
--  Exécuter dans MySQL Workbench avant le premier lancement
-- ================================================================

CREATE DATABASE IF NOT EXISTS nexshop_db
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE nexshop_db;

CREATE TABLE IF NOT EXISTS clients (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    nom        VARCHAR(100) NOT NULL,
    prenom     VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL,
    password   VARCHAR(255) NOT NULL,
    telephone  VARCHAR(20)  NULL,
    adresse    TEXT         NULL,
    actif      TINYINT(1)   NOT NULL DEFAULT 1,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admins (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    nom        VARCHAR(100) NOT NULL,
    prenom     VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL,
    password   VARCHAR(255) NOT NULL,
    role       VARCHAR(50)  NOT NULL DEFAULT 'ADMIN',
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_admin_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    nom         VARCHAR(100) NOT NULL,
    description TEXT         NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS produits (
    id              BIGINT         NOT NULL AUTO_INCREMENT,
    categorie_id    BIGINT         NULL,
    reference       VARCHAR(50)    NOT NULL,
    nom             VARCHAR(255)   NOT NULL,
    description     TEXT           NULL,
    prix            DECIMAL(10,2)  NOT NULL,
    stock           INT            NOT NULL DEFAULT 0,
    stock_min       INT            NOT NULL DEFAULT 5,
    date_expiration DATE           NULL,
    actif           TINYINT(1)     NOT NULL DEFAULT 1,
    created_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_reference (reference),
    CONSTRAINT fk_produit_cat FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS commandes (
    id                BIGINT        NOT NULL AUTO_INCREMENT,
    client_id         BIGINT        NOT NULL,
    reference         VARCHAR(20)   NOT NULL,
    statut            VARCHAR(30)   NOT NULL DEFAULT 'EN_ATTENTE',
    adresse_livraison TEXT          NULL,
    total             DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    note_client       TEXT          NULL,
    note_admin        TEXT          NULL,
    date_commande     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    date_maj          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_reference (reference),
    CONSTRAINT fk_cmd_client FOREIGN KEY (client_id) REFERENCES clients(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS lignes_commande (
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    commande_id   BIGINT        NOT NULL,
    produit_id    BIGINT        NOT NULL,
    nom_produit   VARCHAR(255)  NOT NULL,
    quantite      INT           NOT NULL DEFAULT 1,
    prix_unitaire DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_lc_cmd     FOREIGN KEY (commande_id) REFERENCES commandes(id) ON DELETE CASCADE,
    CONSTRAINT fk_lc_produit FOREIGN KEY (produit_id)  REFERENCES produits(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS historique_statuts (
    id           BIGINT      NOT NULL AUTO_INCREMENT,
    commande_id  BIGINT      NOT NULL,
    statut       VARCHAR(30) NOT NULL,
    commentaire  TEXT        NULL,
    admin_id     BIGINT      NULL,
    created_at   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_hist_cmd   FOREIGN KEY (commande_id) REFERENCES commandes(id) ON DELETE CASCADE,
    CONSTRAINT fk_hist_admin FOREIGN KEY (admin_id)    REFERENCES admins(id)    ON DELETE SET NULL
) ENGINE=InnoDB;

-- ── Données initiales ─────────────────────────────────────────

INSERT INTO admins (nom, prenom, email, password, role) VALUES
    ('Admin',   'Super',   'admin@nexshop.ma',    'admin123',    'SUPER_ADMIN'),
    ('Benali',  'Youssef', 'youssef@nexshop.ma',  'youssef123',  'ADMIN');

INSERT INTO categories (nom, description) VALUES
    ('Informatique',   'PC, accessoires, composants'),
    ('Téléphonie',     'Smartphones et tablettes'),
    ('Électroménager', 'Appareils ménagers'),
    ('Audio & Vidéo',  'TV, enceintes, casques');

INSERT INTO produits (categorie_id, reference, nom, description, prix, stock, stock_min) VALUES
    (1, 'PC-HP-001',   'PC Portable HP Pavilion i7',  'Intel i7, 16Go RAM, 512Go SSD, 15.6"', 15000.00, 25, 5),
    (1, 'PC-DELL-002', 'PC Portable Dell Inspiron i5','Intel i5, 8Go RAM, 256Go SSD, 14"',    11500.00, 18, 5),
    (1, 'PC-LEN-003',  'Laptop Lenovo ThinkPad',      'Intel i7, 16Go RAM, 1To SSD',          18000.00, 10, 3),
    (1, 'ACC-KB-004',  'Clavier Logitech MX Keys',    'Sans fil, rétroéclairé, multi-device',  1200.00, 50, 10),
    (1, 'ACC-MS-005',  'Souris Logitech MX Master 3', 'Ergonomique, sans fil, 4000 DPI',        950.00, 40, 10),
    (2, 'PH-SAM-006',  'Samsung Galaxy S24',           '6.2", 256Go, 8Go RAM, 50MP',          12000.00, 15, 5),
    (2, 'PH-IPH-007',  'iPhone 15 Pro',                '6.1", 256Go, titane, puce A17',        17000.00,  8, 3),
    (3, 'EM-WM-008',   'Machine à laver Samsung 8kg', 'Inverter, 1400t/min, A+++',              6500.00, 12, 3),
    (4, 'TV-LG-009',   'TV LG OLED 55"',              '4K, 120Hz, Smart TV WebOS',            15000.00,  7, 2),
    (4, 'AUD-JBL-010', 'Enceinte JBL Charge 5',       'BT 5.1, 20h autonomie, waterproof',     1800.00, 35, 8);

INSERT INTO clients (nom, prenom, email, password, telephone, adresse) VALUES
    ('Alami',   'Ahmed',  'ahmed@email.com',  'ahmed123',  '0661234567', '15 Rue Mohammed V, Casablanca'),
    ('Benali',  'Fatima', 'fatima@email.com', 'fatima123', '0672345678', '8 Avenue Hassan II, Rabat'),
    ('Chraibi', 'Omar',   'omar@email.com',   'omar123',   '0683456789', '22 Bd Zerktouni, Marrakech');

-- Commande de démo confirmée pour Ahmed
INSERT INTO commandes (client_id, reference, statut, adresse_livraison, total, note_client) VALUES
    (1, 'NX-2026-0001', 'EXPEDIEE', '15 Rue Mohammed V, Casablanca', 16200.00, 'Livrer le matin svp');

INSERT INTO lignes_commande (commande_id, produit_id, nom_produit, quantite, prix_unitaire) VALUES
    (1, 1, 'PC Portable HP Pavilion i7', 1, 15000.00),
    (1, 4, 'Clavier Logitech MX Keys',   1,  1200.00);

INSERT INTO historique_statuts (commande_id, statut, commentaire, admin_id) VALUES
    (1, 'EN_ATTENTE',    'Commande reçue',          1),
    (1, 'CONFIRMEE',     'Paiement validé',          1),
    (1, 'EN_PREPARATION','Préparation en cours',     1),
    (1, 'EXPEDIEE',      'Colis DHL tracking: NX001',1);
