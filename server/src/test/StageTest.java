
package org.udem.ift2255.model;

import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
import java.time.LocalDate;

public class StageTest {

    @Test
    public void testVerifierStageValide() {

        // Arrange
        Stage stage = new Stage(
            "1",
            "Développeur R",
            "Développeur d'apprentissage automatique",
            "The Walt Disney Family of Companies",
            LocalDate.of(2027, 5, 1),
            LocalDate.of(2027, 8, 31),
            "Burbank",
            25
        );

        // Act
        boolean resultat = stage.verifierStage();

        // Assert
        assertTrue(resultat);
    }

    @Test
    public void testVerifierStageRemunerationNegative() {

        // Arrange
        Stage stage = new Stage(
            "2",
            "Développeur R",
            "Développement d'apprentissage automatique",
            "The Walt Disney Family of Companies",
            LocalDate.of(2027, 5, 1),
            LocalDate.of(2027, 8, 31),
            "Burbank",
            -10
        );

        // Act
        boolean resultat = stage.verifierStage();

        // Assert
        assertFalse(resultat);
    }

    @Test
    public void testVerifierStageSansTitre() {

        // Arrange
        Stage stage = new Stage(
            "3",
            "",
            "Développement logiciel",
            "The Walt Disney Family of Companies",
            LocalDate.of(2027, 5, 1),
            LocalDate.of(2027, 8, 31),
            "Burbank",
            25
        );

        // Act
        boolean resultat = stage.verifierStage();

        // Assert
        assertFalse(resultat);
    }
}

