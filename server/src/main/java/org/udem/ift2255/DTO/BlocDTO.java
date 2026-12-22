package org.udem.ift2255.DTO;

import org.udem.ift2255.model.Bloc;
import org.udem.ift2255.model.CoursBref;

import java.util.ArrayList;
import java.util.List;

public record BlocDTO(
        String id,
        String nom,
        String type,
        int maxCredits,
        int minCredits,
        List<CoursBrefDTO> cours
) {
    public static BlocDTO fromEntity(Bloc bloc) {
        List<String> cours = new ArrayList<>();
        for (CoursBref c : bloc.getCours()) {
            cours.add(c.getCode());
        }

        return new BlocDTO(
                bloc.getId(),
                bloc.getNom(),
                bloc.getType(),
                bloc.getMaxCredits(),
                bloc.getMinCredits(),
                bloc.getCours().stream().map(CoursBrefDTO::fromEntity).toList()
        );
    }
}
