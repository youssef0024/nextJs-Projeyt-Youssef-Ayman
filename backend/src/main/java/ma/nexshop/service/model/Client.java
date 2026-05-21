package ma.nexshop.service.model;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor
public class Client {
    private Long id;
    private String nom, prenom, email, password, telephone, adresse;
    private boolean actif;
    private LocalDateTime createdAt;
    public String getNomComplet() { return prenom + " " + nom; }
}
