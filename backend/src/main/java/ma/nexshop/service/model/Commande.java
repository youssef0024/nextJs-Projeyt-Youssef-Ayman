package ma.nexshop.service.model;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor
public class Commande {
    private Long id, clientId;
    private String clientNom, clientEmail, reference, statut, adresseLivraison, noteClient, noteAdmin;
    private Double total;
    private LocalDateTime dateCommande, dateMaj;
    private List<LigneCommande> lignes = new ArrayList<>();
    private List<HistoriqueStatut> historique = new ArrayList<>();

    public Double getTotal() {
        if (lignes != null && !lignes.isEmpty())
            return lignes.stream().mapToDouble(LigneCommande::getSousTotal).sum();
        return total != null ? total : 0.0;
    }
    public String getStatutLabel() {
        if (statut == null) return "";
        return switch (statut) {
            case "PANIER" -> "Panier"; case "EN_ATTENTE" -> "En attente";
            case "CONFIRMEE" -> "Confirmée"; case "EN_PREPARATION" -> "En préparation";
            case "EXPEDIEE" -> "Expédiée"; case "LIVREE" -> "Livrée";
            case "ANNULEE" -> "Annulée"; default -> statut;
        };
    }
    public List<String> getStatutsSuivants() {
        if (statut == null) return List.of();
        return switch (statut) {
            case "EN_ATTENTE"     -> List.of("CONFIRMEE","ANNULEE");
            case "CONFIRMEE"      -> List.of("EN_PREPARATION","ANNULEE");
            case "EN_PREPARATION" -> List.of("EXPEDIEE","ANNULEE");
            case "EXPEDIEE"       -> List.of("LIVREE");
            default -> List.of();
        };
    }
}
