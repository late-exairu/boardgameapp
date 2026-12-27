package boardgameapp.game.model;

import boardgameapp.user.model.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Entity
@Getter
@Setter
@Table(name = "games")
@SQLDelete(sql = "UPDATE games SET is_deleted = true WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class Game {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String title;
    private Integer externalId;
    private Integer minPlayers;
    private Integer maxPlayers;
    private Integer playTime;
    @Column(length = 2048)
    private String imageUrl;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private GameVisibility visibility;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;
    @Column(name = "is_deleted")
    private boolean isDeleted = false;

}
