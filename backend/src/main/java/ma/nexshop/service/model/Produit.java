package ma.nexshop.service.model;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor
public class Produit {
    private Long id, categorieId;
    private String categorieNom, reference, nom, description;
    private Double prix;
    private Integer stock, stockMin;
    private LocalDate dateExpiration;
    private boolean actif;
    private LocalDateTime createdAt, updatedAt;
    public boolean isStockBas()  { return stock != null && stockMin != null && stock <= stockMin; }
    public boolean isEnRupture() { return stock != null && stock == 0; }
}
