package org.udem.ift2255.DTO;

import org.udem.ift2255.model.Orientation;

import java.util.List;

public record OrientationDTO (
        String title,
        List<BlocDTO> blocs
){
    public static OrientationDTO fromEntity(Orientation orientation) {
        List<BlocDTO> blocs = orientation.getBlocs() == null ? null : orientation.getBlocs().stream()
                .map(BlocDTO::fromEntity)
                .toList();
        return new OrientationDTO(
                orientation.getNom(),
                blocs
        );
    }
}
