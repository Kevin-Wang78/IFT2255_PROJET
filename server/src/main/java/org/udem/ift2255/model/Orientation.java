package org.udem.ift2255.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Setter
@Getter
@NoArgsConstructor
public class Orientation {
    private String nom;
    private List<Bloc> blocs;
}