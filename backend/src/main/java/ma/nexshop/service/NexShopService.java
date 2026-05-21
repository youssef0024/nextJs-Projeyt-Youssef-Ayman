package ma.nexshop.service;

import ma.nexshop.dao.article.*;
import ma.nexshop.dao.commande.CommandeDao;
import ma.nexshop.dao.user.*;
import ma.nexshop.service.model.*;
import java.util.List;

public class NexShopService {
    private final ClientDao    clientDao    = new ClientDao();
    private final AdminDao     adminDao     = new AdminDao();
    private final ProduitDao   produitDao   = new ProduitDao();
    private final CategorieDao categorieDao = new CategorieDao();
    private final CommandeDao  commandeDao  = new CommandeDao();

    // Auth
    public Client  loginClient(String email, String pwd) { Client c = clientDao.findByEmail(email); return (c!=null && pwd.equals(c.getPassword())) ? c : null; }
    public Admin   loginAdmin(String email, String pwd)  { Admin a = adminDao.findByEmail(email);   return (a!=null && pwd.equals(a.getPassword()))  ? a : null; }
    public boolean emailExists(String email)             { return clientDao.emailExists(email); }
    public Long    inscrireClient(Client c)              { return clientDao.save(c); }
    public Client  getClientById(Long id)                { return clientDao.findById(id); }
    public List<Client> getAllClients()                  { return clientDao.findAll(); }

    // Produits
    public List<Produit> getAllProduits()   { return produitDao.findAll(); }
    public List<Produit> getProduitsFront(){ return produitDao.findActifs(); }
    public Produit getProduitById(Long id) { return produitDao.findById(id); }
    public List<Produit> searchProduits(String q, Long catId, Double pMin, Double pMax) { return produitDao.search(q,catId,pMin,pMax); }
    public void saveProduit(Produit p)     { produitDao.save(p); }
    public void updateProduit(Produit p)   { produitDao.update(p); }
    public void deleteProduit(Long id)     { produitDao.delete(id); }
    public void updateStock(Long id, int d){ produitDao.updateStock(id, d); }
    public List<Produit> getStockBas()     { return produitDao.findStockBas(); }

    // Categories
    public List<Categorie> getCategories() { return categorieDao.findAll(); }

    // Commandes admin
    public List<Commande> getAllCommandes()              { return commandeDao.findAll(); }
    public List<Commande> getCommandesByStatut(String s){ return commandeDao.findByStatut(s); }
    public Commande getCommandeById(Long id)            { return commandeDao.findById(id); }
    public void changerStatut(Long id,String s,String c,Long adminId){ commandeDao.changerStatut(id,s,c,adminId); }
    public void updateNoteAdmin(Long id, String note)   { commandeDao.updateNoteAdmin(id,note); }

    // Commandes client
    public List<Commande> getCommandesClient(Long clientId){ return commandeDao.findByClient(clientId); }

    // Panier
    public Commande getPanier(Long clientId) { return commandeDao.findPanier(clientId); }
    public void ajouterAuPanier(Long clientId, Long produitId, int qte) {
        Commande panier = commandeDao.findPanier(clientId);
        if (panier == null) {
            Commande c = new Commande(); c.setClientId(clientId); c.setStatut("PANIER");
            Long newId = commandeDao.save(c);
            panier = commandeDao.findById(newId);
        }
        Produit p = produitDao.findById(produitId);
        if (p != null) commandeDao.addLigne(panier.getId(), produitId, p.getNom(), qte, p.getPrix());
    }
    public void modifierLigne(Long ligneId, int qte){ commandeDao.updateLigne(ligneId, qte); }
    public void supprimerLigne(Long ligneId)        { commandeDao.deleteLigne(ligneId); }

    public void passerCommande(Long clientId, String adresse, String note) {
        Commande panier = commandeDao.findPanier(clientId);
        if (panier == null || panier.getLignes().isEmpty()) return;
        try (java.sql.Connection con = ma.nexshop.dao.DatabaseManager.getInstance().getConnection();
             java.sql.PreparedStatement ps = con.prepareStatement(
                "UPDATE commandes SET adresse_livraison=?,note_client=? WHERE id=?")) {
            ps.setString(1,adresse); ps.setString(2,note); ps.setLong(3,panier.getId());
            ps.executeUpdate();
        } catch (Exception e) { e.printStackTrace(); }
        commandeDao.changerStatut(panier.getId(),"EN_ATTENTE","Commande passée par le client",null);
        panier.getLignes().forEach(lc -> produitDao.updateStock(lc.getProduitId(), -lc.getQuantite()));
    }

    // Stats
    public int countProduits()     { return produitDao.countActifs(); }
    public int countClients()      { return clientDao.findAll().size(); }
    public int countEnAttente()    { return commandeDao.countByStatut("EN_ATTENTE"); }
    public int countExpediees()    { return commandeDao.countByStatut("EXPEDIEE"); }
    public double chiffreAffaires(){ return commandeDao.chiffreAffaires(); }
}
