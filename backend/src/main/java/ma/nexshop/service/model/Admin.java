package ma.nexshop.service.model;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @NoArgsConstructor @AllArgsConstructor
public class Admin {
    private Long id;
    private String nom, prenom, email, password, role;
    public String getNomComplet() { return prenom + " " + nom; }
}
