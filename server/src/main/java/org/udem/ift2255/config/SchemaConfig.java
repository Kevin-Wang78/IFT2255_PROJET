package org.udem.ift2255.config;

import org.jdbi.v3.core.Jdbi;

import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.util.List;

public class SchemaConfig {

    private static String createCommentaireTableSQL = """
        CREATE TABLE IF NOT EXISTS commentaire (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cours TEXT NOT NULL,
            difficulte INTEGER NOT NULL,
            heuresConsacres INTEGER NOT NULL,
            creationDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            lastModifiedDate TIMESTAMP
        )
    """;

    // cours is candidate key, one course can have many comments, but one comment belongs to one course
    private static String createCoursEvalueTableSQL = """
        CREATE TABLE IF NOT EXISTS cours_evalue (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cours TEXT NOT NULL UNIQUE,
            difficulteMoyenne REAL,
            heuresConsacresMoyenne REAL,
            commentaireCount INTEGER
        )
    """;

    private static boolean tableExists(Jdbi jdbi, String tableName) {
        try {
            return jdbi.withHandle(handle -> {
                DatabaseMetaData meta = handle.getConnection().getMetaData();
                for (String candidate : List.of(tableName, tableName.toLowerCase(), tableName.toUpperCase())) {
                    try (ResultSet rs = meta.getTables(
                            handle.getConnection().getCatalog(),
                            null,
                            candidate,
                            new String[]{"TABLE"})) {
                        if (rs.next()) {
                            return true;
                        }
                    }
                }
                return false;
            });
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    private static void createIfNotExists(Jdbi jdbi, String tableName, String createTableSQL) {
        if (!tableExists(jdbi, tableName)) {
            IO.print("Creating table: " + tableName);
            jdbi.useHandle(handle -> {
                handle.execute(createTableSQL);
            });
        }
    }

    public static void initSchema(Jdbi jdbi) {
        createIfNotExists(jdbi, "commentaire", createCommentaireTableSQL);
        createIfNotExists(jdbi, "cours_evalue", createCoursEvalueTableSQL);
    }
}
