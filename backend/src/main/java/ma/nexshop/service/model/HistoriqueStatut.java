package ma.nexshop.service.model;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor
public class HistoriqueStatut {
    private Long id, commandeId, adminId;
    private String statut, commentaire, adminNom;
    private LocalDateTime createdAt;
    public String getStatutLabel() {
        if (statut == null) return "";
        return switch (statut) {
            case "EN_ATTENTE" -> "En attente"; case "CONFIRMEE" -> "Confirmée";
            case "EN_PREPARATION" -> "En préparation"; case "EXPEDIEE" -> "Expédiée";
            case "LIVREE" -> "Livrée"; case "ANNULEE" -> "Annulée";
            case "PANIER" -> "Panier"; default -> statut;
        };
    }
}
