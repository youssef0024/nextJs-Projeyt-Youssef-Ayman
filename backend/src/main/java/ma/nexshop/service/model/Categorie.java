package ma.nexshop.service.model;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @NoArgsConstructor @AllArgsConstructor
public class Categorie {
    private Long id;
    private String nom, description;
}
