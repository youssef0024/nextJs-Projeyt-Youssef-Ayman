package ma.nexshop.service.model;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @NoArgsConstructor @AllArgsConstructor
public class LigneCommande {
    private Long id, commandeId, produitId;
    private String nomProduit;
    private Integer quantite;
    private Double prixUnitaire;
    public Double getSousTotal() { return (quantite != null && prixUnitaire != null) ? quantite * prixUnitaire : 0.0; }
}
